import io
import csv
import sqlite3
from collections import defaultdict
from datetime import date, timedelta
from typing import List, Optional, Dict, Any

import numpy as np
import pandas as pd
from fastapi import Depends, FastAPI, HTTPException, UploadFile, File, Query, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from .auth import (
    create_access_token,
    decode_access_token,
    extract_token,
    verify_password,
)
from .database import (
    init_db,
    get_connection,
    create_user,
    get_user_by_email,
    get_user_by_id,
    list_all_users_with_stats,
    update_user_role,
    fetch_user_transactions,
    fetch_all_transactions,
    reset_demo_data,
    get_active_couple_group,
    get_pending_couple_by_owner,
    get_incoming_couple_invites,
    generate_invite_code,
    get_couple_member_ids,
    get_couple_budget_owner_id,
    EXPENSE_CATEGORIES,
    INCOME_CATEGORIES,
)
from .ml_model import ExpenseCategorizer
from .schemas import (
    AuthResponse,
    ContactCreate,
    CoupleInviteCreate,
    CoupleJoinRequest,
    RoleUpdate,
    UserLogin,
    UserOut,
    UserRegister,
    TransactionCreate,
    TransactionOut,
    PredictRequest,
    PredictResponse,
    BudgetUpdate,
)

app = FastAPI(
    title="Sổ Quỹ — Personal & Couple Finance API",
    description="API quản lý quỹ cá nhân và quỹ cặp đôi có phân quyền User/Admin, phân tích dữ liệu chi tiêu và mô hình tự động phân loại.",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

init_db()
categorizer = ExpenseCategorizer()
categorizer.train(fetch_all_transactions())


def get_current_user(token: str = Depends(extract_token)) -> Dict[str, Any]:
    payload = decode_access_token(token)
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token không hợp lệ.",
        )
    user = get_user_by_id(int(user_id))
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Tài khoản không tồn tại.",
        )
    return user


def require_admin(current_user: Dict[str, Any] = Depends(get_current_user)) -> Dict[str, Any]:
    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Chỉ quản trị viên (Admin) mới có quyền truy cập chức năng này.",
        )
    return current_user


def _parse_ref_date(ref_date: Optional[str]) -> date:
    if ref_date:
        try:
            return date.fromisoformat(ref_date[:10])
        except ValueError:
            pass
    return date.today()


def _filter_by_period(
    transactions: List[Dict[str, Any]],
    period: str,
    ref_date_str: Optional[str] = None,
    month: Optional[str] = None,
) -> List[Dict[str, Any]]:
    # Backwards-compatible month param
    if month and month != "all" and period == "all":
        return [tx for tx in transactions if tx["date"].startswith(month)]

    if period == "all":
        return transactions

    ref = _parse_ref_date(ref_date_str)
    if period == "day":
        target = ref.isoformat()
        return [tx for tx in transactions if tx["date"] == target]

    if period == "week":
        week_start = ref - timedelta(days=ref.weekday())
        week_end = week_start + timedelta(days=6)
        start_s, end_s = week_start.isoformat(), week_end.isoformat()
        return [tx for tx in transactions if start_s <= tx["date"] <= end_s]

    if period == "month":
        prefix = ref.isoformat()[:7]
        return [tx for tx in transactions if tx["date"].startswith(prefix)]

    if period == "year":
        prefix = ref.isoformat()[:4]
        return [tx for tx in transactions if tx["date"].startswith(prefix)]

    return transactions


def _flag_anomalies(transactions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Flag expense transactions that exceed mean + 2*std within their category (z-score > 2)."""
    by_cat: Dict[str, List[float]] = defaultdict(list)
    for tx in transactions:
        if tx["type"] == "expense":
            by_cat[tx["category"]].append(float(tx["amount"]))

    thresholds: Dict[str, float] = {}
    for cat, amounts in by_cat.items():
        if len(amounts) >= 3:
            mean = float(np.mean(amounts))
            std = float(np.std(amounts))
            if std > 0:
                thresholds[cat] = mean + 2.0 * std

    enriched = []
    for tx in transactions:
        item = dict(tx)
        item["is_anomaly"] = (
            tx["type"] == "expense"
            and tx["category"] in thresholds
            and float(tx["amount"]) > thresholds[tx["category"]]
        )
        enriched.append(item)
    return enriched


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "soquy-finance-api"}


@app.post("/api/contact", status_code=status.HTTP_201_CREATED)
def submit_contact(payload: ContactCreate):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        """
        INSERT INTO contact_messages (full_name, email, subject, message)
        VALUES (?, ?, ?, ?)
        """,
        (
            payload.full_name.strip(),
            payload.email.strip().lower(),
            payload.subject.strip(),
            payload.message.strip(),
        ),
    )
    msg_id = cur.lastrowid
    conn.commit()
    conn.close()
    return {"sent": True, "id": msg_id}


# ---------------- Authentication Endpoints ----------------

@app.post("/api/auth/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(payload: UserRegister):
    email = payload.email.strip().lower()
    if "@" not in email or "." not in email.split("@")[-1]:
        raise HTTPException(status_code=400, detail="Email không đúng định dạng.")

    if get_user_by_email(email):
        raise HTTPException(status_code=409, detail="Email này đã được đăng ký.")

    try:
        user = create_user(
            full_name=payload.full_name,
            email=email,
            password=payload.password,
            seed_demo=payload.seed_demo_data,
            role="user",
        )
    except Exception as exc:
        if "unique" in str(exc).lower() or isinstance(exc, sqlite3.IntegrityError):
            raise HTTPException(status_code=409, detail="Email này đã được đăng ký.")
        raise

    token = create_access_token(user["id"], user["email"])
    return {"access_token": token, "token_type": "bearer", "user": user}


@app.post("/api/auth/login", response_model=AuthResponse)
def login(payload: UserLogin):
    user_record = get_user_by_email(payload.email)
    if not user_record or not verify_password(payload.password, user_record["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email hoặc mật khẩu không chính xác.",
        )

    user_out = {
        "id": user_record["id"],
        "full_name": user_record["full_name"],
        "email": user_record["email"],
        "role": user_record["role"],
        "coins": user_record["coins"],
        "points": user_record["points"],
        "streak_days": user_record["streak_days"],
        "last_checkin_date": user_record["last_checkin_date"],
        "created_at": user_record["created_at"],
    }
    token = create_access_token(user_out["id"], user_out["email"])
    return {"access_token": token, "token_type": "bearer", "user": user_out}


@app.get("/api/auth/me", response_model=UserOut)
def get_me(current_user: Dict[str, Any] = Depends(get_current_user)):
    return current_user


# ---------------- User Finance Endpoints ----------------

@app.get("/api/categories")
def get_categories(current_user: Dict[str, Any] = Depends(get_current_user)):
    return {
        "expense": EXPENSE_CATEGORIES,
        "income": INCOME_CATEGORIES,
    }


@app.get("/api/transactions", response_model=List[TransactionOut])
def list_transactions(
    fund_type: str = Query("personal", pattern="^(personal|couple)$"),
    period: str = Query("month", pattern="^(day|week|month|year|all)$"),
    ref_date: Optional[str] = Query(None, description="YYYY-MM-DD"),
    month: Optional[str] = Query(None, description="Filter by YYYY-MM"),
    category: Optional[str] = Query(None),
    tx_type: Optional[str] = Query(None, alias="type"),
    search: Optional[str] = Query(None),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    all_tx = _flag_anomalies(fetch_user_transactions(current_user["id"], fund_type))
    scoped = _filter_by_period(all_tx, period, ref_date, month)
    results = []
    for tx in scoped:
        if category and category != "all" and tx["category"] != category:
            continue
        if tx_type and tx_type != "all" and tx["type"] != tx_type:
            continue
        if search and search.lower() not in tx["description"].lower():
            continue
        results.append(tx)
    return results


@app.post("/api/transactions", response_model=TransactionOut)
def create_transaction(
    payload: TransactionCreate,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    category = (payload.category or "").strip()
    ml_confidence: Optional[float] = None

    if not category:
        pred = categorizer.predict(payload.description, payload.type)
        category = pred["category"]
        ml_confidence = pred["confidence"]
    else:
        pred = categorizer.predict(payload.description, payload.type)
        if pred["category"] == category:
            ml_confidence = pred["confidence"]

    contributor = (payload.contributor or "Mình").strip() or "Mình"

    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        """
        INSERT INTO transactions (
            user_id, date, description, amount, type, fund_type, contributor, category, payment_method, ml_confidence
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            current_user["id"],
            payload.date,
            payload.description.strip(),
            payload.amount,
            payload.type,
            payload.fund_type,
            contributor,
            category,
            payload.payment_method,
            ml_confidence,
        ),
    )
    new_id = cur.lastrowid
    conn.commit()
    conn.close()

    all_tx = _flag_anomalies(fetch_user_transactions(current_user["id"], payload.fund_type))
    for tx in all_tx:
        if tx["id"] == new_id:
            return tx
    raise HTTPException(status_code=500, detail="Không thể tạo giao dịch.")


@app.delete("/api/transactions/{tx_id}")
def delete_transaction(
    tx_id: int,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    member_ids = get_couple_member_ids(current_user["id"])
    placeholders = ",".join("?" for _ in member_ids)
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        f"""
        DELETE FROM transactions
        WHERE id = ?
          AND (
            user_id = ?
            OR (fund_type = 'couple' AND user_id IN ({placeholders}))
          )
        """,
        [tx_id, current_user["id"], *member_ids],
    )
    deleted = cur.rowcount
    conn.commit()
    conn.close()
    if deleted == 0:
        raise HTTPException(status_code=404, detail="Không tìm thấy giao dịch.")
    return {"deleted": True, "id": tx_id}


@app.post("/api/ml/predict", response_model=PredictResponse)
def predict_category(
    payload: PredictRequest,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    return categorizer.predict(payload.description, payload.type)


@app.get("/api/analytics/summary")
def get_analytics_summary(
    fund_type: str = Query("personal", pattern="^(personal|couple)$"),
    period: str = Query("month", pattern="^(day|week|month|year|all)$"),
    ref_date: Optional[str] = Query(None, description="YYYY-MM-DD"),
    month: Optional[str] = Query(None, description="YYYY-MM or empty for all"),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    all_tx = _flag_anomalies(fetch_user_transactions(current_user["id"], fund_type))
    months = sorted(list({tx["date"][:7] for tx in all_tx}))

    filtered = _filter_by_period(all_tx, period, ref_date, month)

    total_income = sum(tx["amount"] for tx in filtered if tx["type"] == "income")
    total_expense = sum(tx["amount"] for tx in filtered if tx["type"] == "expense")
    raw_balance = total_income - total_expense
    net_balance = max(raw_balance, 0.0)
    deficit = max(-raw_balance, 0.0)
    savings_rate = round((net_balance / total_income) * 100, 1) if total_income > 0 else 0.0

    dates = sorted({tx["date"] for tx in filtered if tx["type"] == "expense"})
    active_days = max(len(dates), 1)
    avg_daily_expense = round(total_expense / active_days, 0) if total_expense > 0 else 0.0

    cat_totals: Dict[str, float] = defaultdict(float)
    for tx in filtered:
        if tx["type"] == "expense":
            cat_totals[tx["category"]] += tx["amount"]

    top_category = max(cat_totals.items(), key=lambda x: x[1])[0] if cat_totals else "Chưa có"
    top_category_amount = cat_totals.get(top_category, 0.0)

    mom_change = None
    if month and month != "all" and month in months:
        idx = months.index(month)
        if idx > 0:
            prev_month = months[idx - 1]
            prev_expense = sum(
                tx["amount"]
                for tx in all_tx
                if tx["type"] == "expense" and tx["date"].startswith(prev_month)
            )
            if prev_expense > 0:
                mom_change = round(((total_expense - prev_expense) / prev_expense) * 100, 1)

    # Contributor breakdown (useful for Couple Fund)
    contrib_income: Dict[str, float] = defaultdict(float)
    contrib_expense: Dict[str, float] = defaultdict(float)
    for tx in filtered:
        who = tx.get("contributor") or "Mình"
        if tx["type"] == "income":
            contrib_income[who] += tx["amount"]
        else:
            contrib_expense[who] += tx["amount"]

    contributors = [
        {
            "name": name,
            "contributed": contrib_income.get(name, 0.0),
            "spent": contrib_expense.get(name, 0.0),
        }
        for name in sorted(set(list(contrib_income.keys()) + list(contrib_expense.keys())))
    ]

    anomalies = [tx for tx in filtered if tx["is_anomaly"]]

    return {
        "fund_type": fund_type,
        "available_months": months,
        "selected_month": month or "all",
        "total_income": total_income,
        "total_expense": total_expense,
        "net_balance": net_balance,
        "deficit": deficit,
        "savings_rate": savings_rate,
        "avg_daily_expense": avg_daily_expense,
        "transaction_count": len(filtered),
        "top_category": top_category,
        "top_category_amount": top_category_amount,
        "mom_expense_change": mom_change,
        "anomaly_count": len(anomalies),
        "anomalies": anomalies,
        "contributors": contributors,
    }


@app.get("/api/analytics/monthly")
def get_monthly_cashflow(
    fund_type: str = Query("personal", pattern="^(personal|couple)$"),
    period: str = Query("month", pattern="^(day|week|month|year|all)$"),
    ref_date: Optional[str] = Query(None, description="YYYY-MM-DD"),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    all_tx = fetch_user_transactions(current_user["id"], fund_type)
    ref = _parse_ref_date(ref_date)

    buckets: Dict[str, Dict[str, float]] = defaultdict(lambda: {"income": 0.0, "expense": 0.0})

    if period == "day":
        # Show last 7 days ending at ref_date
        days = [(ref - timedelta(days=i)).isoformat() for i in range(6, -1, -1)]
        for d in days:
            buckets[d] = {"income": 0.0, "expense": 0.0}
        for tx in all_tx:
            if tx["date"] in buckets:
                buckets[tx["date"]][tx["type"]] += tx["amount"]
        keys = days
        label_fn = lambda k: f"{k[8:10]}/{k[5:7]}"
    elif period == "week":
        # Show last 6 ISO weeks ending at ref_date's week
        cur_mon = ref - timedelta(days=ref.weekday())
        week_starts = [cur_mon - timedelta(weeks=i) for i in range(5, -1, -1)]
        keys = [ws.isoformat() for ws in week_starts]
        for k in keys:
            buckets[k] = {"income": 0.0, "expense": 0.0}
        for tx in all_tx:
            try:
                d = date.fromisoformat(tx["date"])
            except ValueError:
                continue
            ws = (d - timedelta(days=d.weekday())).isoformat()
            if ws in buckets:
                buckets[ws][tx["type"]] += tx["amount"]
        label_fn = lambda k: f"T{date.fromisoformat(k).isocalendar()[1]} ({k[8:10]}/{k[5:7]})"
    elif period == "year":
        # Group by year
        for tx in all_tx:
            y = tx["date"][:4]
            buckets[y][tx["type"]] += tx["amount"]
        keys = sorted(buckets.keys()) or [str(ref.year)]
        label_fn = lambda k: f"Năm {k}"
    else:
        # Group by month (YYYY-MM)
        for tx in all_tx:
            m = tx["date"][:7]
            buckets[m][tx["type"]] += tx["amount"]
        keys = sorted(buckets.keys())
        label_fn = lambda k: k

    result = []
    for k in keys:
        inc = buckets[k]["income"]
        exp = buckets[k]["expense"]
        result.append(
            {
                "month": label_fn(k),
                "income": inc,
                "expense": exp,
                "savings": max(inc - exp, 0.0),
                "savings_rate": round((max(inc - exp, 0.0) / inc) * 100, 1) if inc > 0 else 0.0,
            }
        )
    return result


@app.get("/api/analytics/categories")
def get_category_breakdown(
    fund_type: str = Query("personal", pattern="^(personal|couple)$"),
    period: str = Query("month", pattern="^(day|week|month|year|all)$"),
    ref_date: Optional[str] = Query(None, description="YYYY-MM-DD"),
    month: Optional[str] = Query(None),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    all_tx = fetch_user_transactions(current_user["id"], fund_type)
    scoped = _filter_by_period(all_tx, period, ref_date, month)
    filtered = [tx for tx in scoped if tx["type"] == "expense"]

    budget_owner_id = (
        get_couple_budget_owner_id(current_user["id"])
        if fund_type == "couple"
        else current_user["id"]
    )
    conn = get_connection()
    budget_rows = conn.execute(
        "SELECT category, monthly_limit FROM budgets WHERE user_id = ? AND fund_type = ?",
        (budget_owner_id, fund_type),
    ).fetchall()
    conn.close()
    budgets = {r["category"]: float(r["monthly_limit"]) for r in budget_rows}

    # Scale monthly budget smoothly according to active period
    if period == "day":
        scale = 1 / 30.0
    elif period == "week":
        scale = 7 / 30.0
    elif period == "year":
        scale = 12.0
    elif period == "all":
        scale = max(len({tx["date"][:7] for tx in all_tx}), 1)
    else:
        scale = 1.0

    totals: Dict[str, float] = defaultdict(float)
    counts: Dict[str, int] = defaultdict(int)
    for tx in filtered:
        totals[tx["category"]] += tx["amount"]
        counts[tx["category"]] += 1

    grand_total = sum(totals.values())
    breakdown = []
    for cat in EXPENSE_CATEGORIES:
        spent = totals.get(cat, 0.0)
        monthly_limit = budgets.get(cat, 0.0)
        limit = round(monthly_limit * scale, 0)
        pct_of_total = round((spent / grand_total) * 100, 1) if grand_total > 0 else 0.0

        if monthly_limit <= 0:
            utilization = 0.0
            budget_status = "unset"
        else:
            utilization = round((spent / limit) * 100, 1) if limit > 0 else 0.0
            budget_status = "over" if utilization > 100 else ("warning" if utilization >= 80 else "ok")

        breakdown.append(
            {
                "category": cat,
                "amount": spent,
                "count": counts.get(cat, 0),
                "percentage": pct_of_total,
                "budget_limit": limit,
                "monthly_limit": monthly_limit,
                "utilization": utilization,
                "status": budget_status,
            }
        )

    breakdown.sort(key=lambda x: x["amount"], reverse=True)
    return breakdown


@app.put("/api/budgets")
def update_budget(
    payload: BudgetUpdate,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    budget_owner_id = (
        get_couple_budget_owner_id(current_user["id"])
        if payload.fund_type == "couple"
        else current_user["id"]
    )
    conn = get_connection()
    conn.execute(
        """
        INSERT INTO budgets (user_id, fund_type, category, monthly_limit) VALUES (?, ?, ?, ?)
        ON CONFLICT(user_id, fund_type, category) DO UPDATE SET monthly_limit = excluded.monthly_limit
        """,
        (budget_owner_id, payload.fund_type, payload.category, payload.monthly_limit),
    )
    conn.commit()
    conn.close()
    return {
        "updated": True,
        "fund_type": payload.fund_type,
        "category": payload.category,
        "monthly_limit": payload.monthly_limit,
    }


@app.post("/api/transactions/import-csv")
async def import_csv(
    fund_type: str = Query("personal", pattern="^(personal|couple)$"),
    file: UploadFile = File(...),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Vui lòng tải lên tệp định dạng .csv")

    raw = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(raw))
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Không thể đọc file CSV: {exc}")

    df.columns = [c.strip().lower() for c in df.columns]
    required = {"date", "description", "amount"}
    if not required.issubset(set(df.columns)):
        raise HTTPException(
            status_code=400,
            detail="CSV cần có ít nhất các cột: date, description, amount (tùy chọn: type, category, payment_method, contributor)",
        )

    inserted = 0
    auto_categorized = 0
    conn = get_connection()
    cur = conn.cursor()

    for _, row in df.iterrows():
        desc = str(row["description"]).strip()
        if not desc or desc.lower() == "nan":
            continue
        try:
            amount = float(row["amount"])
            if amount <= 0:
                continue
        except (ValueError, TypeError):
            continue

        tx_date = str(row["date"]).strip()[:10]
        tx_type = str(row.get("type", "expense")).strip().lower()
        if tx_type not in ("income", "expense"):
            tx_type = "expense"

        payment_method = str(row.get("payment_method", "Chuyển khoản")).strip()
        if not payment_method or payment_method.lower() == "nan":
            payment_method = "Chuyển khoản"

        contributor = str(row.get("contributor", "Mình" if fund_type == "personal" else "Quỹ chung")).strip()
        if not contributor or contributor.lower() == "nan":
            contributor = "Mình" if fund_type == "personal" else "Quỹ chung"

        raw_cat = str(row.get("category", "")).strip()
        ml_conf = None
        if not raw_cat or raw_cat.lower() == "nan":
            pred = categorizer.predict(desc, tx_type)
            category = pred["category"]
            ml_conf = pred["confidence"]
            auto_categorized += 1
        else:
            category = raw_cat

        cur.execute(
            """
            INSERT INTO transactions (
                user_id, date, description, amount, type, fund_type, contributor, category, payment_method, ml_confidence
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                current_user["id"],
                tx_date,
                desc,
                amount,
                tx_type,
                fund_type,
                contributor,
                category,
                payment_method,
                ml_conf,
            ),
        )
        inserted += 1

    conn.commit()
    conn.close()
    return {
        "imported": inserted,
        "auto_categorized": auto_categorized,
    }


@app.get("/api/transactions/export-csv")
def export_csv(
    fund_type: str = Query("personal", pattern="^(personal|couple)$"),
    month: Optional[str] = Query(None),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    all_tx = fetch_user_transactions(current_user["id"], fund_type)
    filtered = [tx for tx in all_tx if (not month or month == "all" or tx["date"].startswith(month))]

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["date", "description", "amount", "type", "fund_type", "contributor", "category", "payment_method"])
    for tx in filtered:
        writer.writerow([
            tx["date"],
            tx["description"],
            tx["amount"],
            tx["type"],
            tx["fund_type"],
            tx["contributor"],
            tx["category"],
            tx["payment_method"],
        ])

    output.seek(0)
    filename = f"soquy_{fund_type}_{month or 'all'}.csv"
    return StreamingResponse(
        iter([output.getvalue().encode("utf-8-sig")]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.post("/api/demo/reset")
def reset_demo(current_user: Dict[str, Any] = Depends(get_current_user)):
    count = reset_demo_data(current_user["id"])
    return {"reset": True, "transactions_seeded": count}


# ---------------- Couple Linking Endpoints ----------------

@app.get("/api/couple/status")
def get_couple_status(current_user: Dict[str, Any] = Depends(get_current_user)):
    active = get_active_couple_group(current_user["id"])
    if active:
        is_user1 = int(active["user1_id"]) == int(current_user["id"])
        partner = {
            "id": active["user2_id"] if is_user1 else active["user1_id"],
            "full_name": active["user2_name"] if is_user1 else active["user1_name"],
            "email": active["user2_email"] if is_user1 else active["user1_email"],
        }
        return {
            "status": "active",
            "group": {
                "id": active["id"],
                "invite_code": active["invite_code"],
                "partner": partner,
            },
            "incoming_invites": [],
        }

    pending = get_pending_couple_by_owner(current_user["id"])
    incoming = get_incoming_couple_invites(current_user["email"])
    return {
        "status": "pending" if pending else "none",
        "group": (
            {
                "id": pending["id"],
                "invite_code": pending["invite_code"],
                "invited_email": pending["invited_email"],
            }
            if pending
            else None
        ),
        "incoming_invites": incoming,
    }


@app.post("/api/couple/invite")
def create_couple_invite(
    payload: CoupleInviteCreate,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    if get_active_couple_group(current_user["id"]):
        raise HTTPException(status_code=400, detail="Bạn đã liên kết Quỹ Cặp Đôi rồi.")

    partner_email = (payload.partner_email or "").strip().lower() or None
    if partner_email:
        if partner_email == current_user["email"].lower():
            raise HTTPException(status_code=400, detail="Không thể tự mời chính mình.")
        target_user = get_user_by_email(partner_email)
        if target_user and get_active_couple_group(target_user["id"]):
            raise HTTPException(
                status_code=400,
                detail="Tài khoản này đã liên kết Quỹ Cặp Đôi với người khác.",
            )

    conn = get_connection()
    cur = conn.cursor()
    # Replace any previous pending invite owned by this user
    cur.execute(
        "DELETE FROM couple_groups WHERE user1_id = ? AND status = 'pending'",
        (current_user["id"],),
    )

    code = generate_invite_code()
    for _ in range(5):
        exists = cur.execute(
            "SELECT 1 FROM couple_groups WHERE invite_code = ?", (code,)
        ).fetchone()
        if not exists:
            break
        code = generate_invite_code()

    cur.execute(
        """
        INSERT INTO couple_groups (invite_code, user1_id, invited_email, status)
        VALUES (?, ?, ?, 'pending')
        """,
        (code, current_user["id"], partner_email),
    )
    group_id = cur.lastrowid
    conn.commit()
    conn.close()

    return {
        "created": True,
        "id": group_id,
        "invite_code": code,
        "invited_email": partner_email,
    }


@app.post("/api/couple/join")
def join_couple_by_code(
    payload: CoupleJoinRequest,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    if get_active_couple_group(current_user["id"]):
        raise HTTPException(status_code=400, detail="Bạn đã liên kết Quỹ Cặp Đôi rồi.")

    code = payload.invite_code.strip().upper()
    conn = get_connection()
    cur = conn.cursor()
    group = cur.execute(
        "SELECT * FROM couple_groups WHERE UPPER(invite_code) = ? AND status = 'pending'",
        (code,),
    ).fetchone()

    if not group:
        conn.close()
        raise HTTPException(status_code=404, detail="Mã mời không tồn tại hoặc đã được sử dụng.")

    if int(group["user1_id"]) == int(current_user["id"]):
        conn.close()
        raise HTTPException(status_code=400, detail="Bạn không thể dùng mã mời của chính mình.")

    if group["invited_email"] and group["invited_email"].lower() != current_user["email"].lower():
        conn.close()
        raise HTTPException(status_code=403, detail="Mã mời này chỉ dành cho email được mời.")

    # Remove any pending invite created by current_user before joining
    cur.execute(
        "DELETE FROM couple_groups WHERE user1_id = ? AND status = 'pending'",
        (current_user["id"],),
    )
    cur.execute(
        "UPDATE couple_groups SET user2_id = ?, status = 'active' WHERE id = ?",
        (current_user["id"], group["id"]),
    )
    conn.commit()
    conn.close()

    return {"joined": True, "status": get_couple_status(current_user)}


@app.post("/api/couple/decline/{group_id}")
def decline_couple_invite(
    group_id: int,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        """
        DELETE FROM couple_groups
        WHERE id = ? AND status = 'pending' AND LOWER(invited_email) = LOWER(?)
        """,
        (group_id, current_user["email"]),
    )
    conn.commit()
    conn.close()
    return {"declined": True}


@app.post("/api/couple/unlink")
def unlink_couple(current_user: Dict[str, Any] = Depends(get_current_user)):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        "DELETE FROM couple_groups WHERE user1_id = ? OR user2_id = ?",
        (current_user["id"], current_user["id"]),
    )
    conn.commit()
    conn.close()
    return {"unlinked": True}


# ---------------- Rewards, Daily Check-in & Coins Endpoints ----------------

CHECKIN_REWARDS = [10, 15, 20, 25, 30, 40, 100]

REWARD_BADGES = [
    {"key": "starter_piggy", "name": "Heo Đất Tân Thủ", "cost": 30, "icon": "piggy"},
    {"key": "streak_keeper", "name": "Giữ Lửa Kỷ Luật", "cost": 80, "icon": "flame"},
    {"key": "couple_goal", "name": "Quỹ Đôi Gắn Kết", "cost": 120, "icon": "heart"},
    {"key": "saving_master", "name": "Cao Thủ Tiết Kiệm", "cost": 200, "icon": "trophy"},
]


def _get_daily_missions(conn: sqlite3.Connection, user_id: int, today_str: str) -> List[Dict[str, Any]]:
    checked_in = (
        conn.execute(
            "SELECT 1 FROM daily_checkins WHERE user_id = ? AND checkin_date = ?",
            (user_id, today_str),
        ).fetchone()
        is not None
    )
    tx_today_row = conn.execute(
        "SELECT COUNT(*) AS cnt FROM transactions WHERE user_id = ? AND date = ?",
        (user_id, today_str),
    ).fetchone()
    tx_today = tx_today_row["cnt"] if tx_today_row else 0
    budget_set_row = conn.execute(
        "SELECT COUNT(*) AS cnt FROM budgets WHERE user_id = ? AND monthly_limit > 0",
        (user_id,),
    ).fetchone()
    budget_set = budget_set_row["cnt"] if budget_set_row else 0

    claimed_rows = conn.execute(
        "SELECT mission_key FROM claimed_missions WHERE user_id = ? AND claim_date = ?",
        (user_id, today_str),
    ).fetchall()
    claimed_keys = {r["mission_key"] for r in claimed_rows}

    return [
        {
            "key": "daily_checkin",
            "title": "Điểm danh hôm nay",
            "reward_coins": 10,
            "reward_points": 10,
            "completed": checked_in,
            "claimed": checked_in,  # auto-awarded on check-in
            "auto": True,
        },
        {
            "key": "log_transaction",
            "title": "Ghi ít nhất 1 giao dịch hôm nay",
            "reward_coins": 15,
            "reward_points": 20,
            "completed": tx_today >= 1,
            "claimed": "log_transaction" in claimed_keys,
            "auto": False,
        },
        {
            "key": "set_budget",
            "title": "Đặt hạn mức cho 1 hạng mục",
            "reward_coins": 20,
            "reward_points": 25,
            "completed": budget_set >= 1,
            "claimed": "set_budget" in claimed_keys,
            "auto": False,
        },
    ]


@app.get("/api/rewards/status")
def get_rewards_status(current_user: Dict[str, Any] = Depends(get_current_user)):
    today_str = date.today().isoformat()
    conn = get_connection()

    checked_in_today = (
        conn.execute(
            "SELECT 1 FROM daily_checkins WHERE user_id = ? AND checkin_date = ?",
            (current_user["id"], today_str),
        ).fetchone()
        is not None
    )

    missions = _get_daily_missions(conn, current_user["id"], today_str)

    unlocked_rows = conn.execute(
        "SELECT badge_key FROM unlocked_badges WHERE user_id = ?",
        (current_user["id"],),
    ).fetchall()
    unlocked_keys = {r["badge_key"] for r in unlocked_rows}
    conn.close()

    streak = current_user.get("streak_days", 0)
    current_day_index = ((streak - 1) % 7) + 1 if streak > 0 else 0
    next_day_index = (streak % 7) + 1 if not checked_in_today else current_day_index

    week_plan = []
    for i, reward in enumerate(CHECKIN_REWARDS, start=1):
        done = i <= current_day_index if (checked_in_today or streak > 0) else False
        if not checked_in_today and streak > 0 and streak % 7 == 0:
            done = False
        week_plan.append(
            {
                "day": i,
                "coins": reward,
                "claimed": done,
                "is_today": (not checked_in_today) and (i == next_day_index),
            }
        )

    badges = [
        {**b, "unlocked": b["key"] in unlocked_keys}
        for b in REWARD_BADGES
    ]

    return {
        "coins": current_user.get("coins", 0),
        "points": current_user.get("points", 0),
        "streak_days": streak,
        "checked_in_today": checked_in_today,
        "week_plan": week_plan,
        "missions": missions,
        "badges": badges,
    }


@app.post("/api/rewards/checkin")
def daily_checkin(current_user: Dict[str, Any] = Depends(get_current_user)):
    today = date.today()
    today_str = today.isoformat()
    yesterday_str = (today - timedelta(days=1)).isoformat()

    conn = get_connection()
    cur = conn.cursor()
    exists = cur.execute(
        "SELECT 1 FROM daily_checkins WHERE user_id = ? AND checkin_date = ?",
        (current_user["id"], today_str),
    ).fetchone()
    if exists:
        conn.close()
        raise HTTPException(status_code=400, detail="Bạn đã điểm danh hôm nay rồi!")

    last_date = current_user.get("last_checkin_date")
    prev_streak = current_user.get("streak_days", 0)
    new_streak = (prev_streak + 1) if last_date == yesterday_str else 1
    coins_earned = CHECKIN_REWARDS[(new_streak - 1) % 7]
    points_earned = 10

    cur.execute(
        "INSERT INTO daily_checkins (user_id, checkin_date, coins_earned) VALUES (?, ?, ?)",
        (current_user["id"], today_str, coins_earned),
    )
    cur.execute(
        """
        UPDATE users
        SET coins = coins + ?, points = points + ?, streak_days = ?, last_checkin_date = ?
        WHERE id = ?
        """,
        (coins_earned, points_earned, new_streak, today_str, current_user["id"]),
    )
    conn.commit()
    conn.close()

    updated_user = get_user_by_id(current_user["id"])
    return {
        "checked_in": True,
        "coins_earned": coins_earned,
        "points_earned": points_earned,
        "streak_days": new_streak,
        "user": updated_user,
    }


@app.post("/api/rewards/missions/{mission_key}/claim")
def claim_mission(
    mission_key: str,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    today_str = date.today().isoformat()
    conn = get_connection()
    missions = _get_daily_missions(conn, current_user["id"], today_str)
    target = next((m for m in missions if m["key"] == mission_key), None)

    if not target or target.get("auto"):
        conn.close()
        raise HTTPException(status_code=404, detail="Nhiệm vụ không hợp lệ.")
    if not target["completed"]:
        conn.close()
        raise HTTPException(status_code=400, detail="Bạn chưa hoàn thành nhiệm vụ này hôm nay.")
    if target["claimed"]:
        conn.close()
        raise HTTPException(status_code=400, detail="Bạn đã nhận thưởng nhiệm vụ này hôm nay.")

    cur = conn.cursor()
    cur.execute(
        "INSERT INTO claimed_missions (user_id, mission_key, claim_date) VALUES (?, ?, ?)",
        (current_user["id"], mission_key, today_str),
    )
    cur.execute(
        "UPDATE users SET coins = coins + ?, points = points + ? WHERE id = ?",
        (target["reward_coins"], target["reward_points"], current_user["id"]),
    )
    conn.commit()
    conn.close()

    return {
        "claimed": True,
        "coins_earned": target["reward_coins"],
        "points_earned": target["reward_points"],
        "user": get_user_by_id(current_user["id"]),
    }


@app.post("/api/rewards/badges/{badge_key}/unlock")
def unlock_badge(
    badge_key: str,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    badge = next((b for b in REWARD_BADGES if b["key"] == badge_key), None)
    if not badge:
        raise HTTPException(status_code=404, detail="Huy hiệu không tồn tại.")

    conn = get_connection()
    cur = conn.cursor()
    already = cur.execute(
        "SELECT 1 FROM unlocked_badges WHERE user_id = ? AND badge_key = ?",
        (current_user["id"], badge_key),
    ).fetchone()
    if already:
        conn.close()
        raise HTTPException(status_code=400, detail="Bạn đã sở hữu huy hiệu này.")

    if current_user.get("coins", 0) < badge["cost"]:
        conn.close()
        raise HTTPException(status_code=400, detail="Chưa đủ xu để đổi huy hiệu này.")

    cur.execute(
        "INSERT INTO unlocked_badges (user_id, badge_key) VALUES (?, ?)",
        (current_user["id"], badge_key),
    )
    cur.execute(
        "UPDATE users SET coins = coins - ?, points = points + 30 WHERE id = ?",
        (badge["cost"], current_user["id"]),
    )
    conn.commit()
    conn.close()

    return {
        "unlocked": True,
        "badge": badge,
        "user": get_user_by_id(current_user["id"]),
    }


# ---------------- Admin Endpoints (RBAC Protected) ----------------

@app.get("/api/admin/overview")
def admin_overview(admin_user: Dict[str, Any] = Depends(require_admin)):
    users = list_all_users_with_stats()
    all_tx = fetch_all_transactions()
    personal_count = sum(1 for tx in all_tx if tx["fund_type"] == "personal")
    couple_count = sum(1 for tx in all_tx if tx["fund_type"] == "couple")
    conn = get_connection()
    contact_rows = conn.execute(
        "SELECT id, full_name, email, subject, message, created_at FROM contact_messages ORDER BY id DESC LIMIT 20"
    ).fetchall()
    conn.close()
    return {
        "total_users": len(users),
        "admin_count": sum(1 for u in users if u["role"] == "admin"),
        "total_transactions": len(all_tx),
        "personal_transactions": personal_count,
        "couple_transactions": couple_count,
        "users": users,
        "contact_messages": [dict(r) for r in contact_rows],
        "ml_metrics": categorizer.metrics,
    }


@app.get("/api/admin/ml/metrics")
def admin_ml_metrics(admin_user: Dict[str, Any] = Depends(require_admin)):
    return categorizer.metrics


@app.post("/api/admin/ml/retrain")
def admin_retrain_ml(admin_user: Dict[str, Any] = Depends(require_admin)):
    metrics = categorizer.train(fetch_all_transactions())
    return {"status": "retrained", "metrics": metrics}


@app.patch("/api/admin/users/{user_id}/role", response_model=UserOut)
def admin_update_user_role(
    user_id: int,
    payload: RoleUpdate,
    admin_user: Dict[str, Any] = Depends(require_admin),
):
    if user_id == admin_user["id"] and payload.role != "admin":
        raise HTTPException(
            status_code=400,
            detail="Không thể tự hạ quyền Admin của chính mình.",
        )
    updated = update_user_role(user_id, payload.role)
    if not updated:
        raise HTTPException(status_code=404, detail="Không tìm thấy người dùng.")
    return updated
