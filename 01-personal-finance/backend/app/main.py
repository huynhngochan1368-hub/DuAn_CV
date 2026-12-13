import io
import csv
import sqlite3
from collections import defaultdict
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
    fetch_user_transactions,
    fetch_all_transactions,
    reset_demo_data,
    EXPENSE_CATEGORIES,
    INCOME_CATEGORIES,
)
from .ml_model import ExpenseCategorizer
from .schemas import (
    AuthResponse,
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
    title="Personal Finance & Auto-Categorization API",
    description="API quản lý tài chính cá nhân có xác thực tài khoản (JWT), phân tích dữ liệu chi tiêu và tự động phân loại bằng Machine Learning.",
    version="1.1.0",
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
    return {"status": "ok", "service": "personal-finance-api"}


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
        )
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=409, detail="Email này đã được đăng ký.")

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
        "created_at": user_record["created_at"],
    }
    token = create_access_token(user_out["id"], user_out["email"])
    return {"access_token": token, "token_type": "bearer", "user": user_out}


@app.get("/api/auth/me", response_model=UserOut)
def get_me(current_user: Dict[str, Any] = Depends(get_current_user)):
    return current_user


# ---------------- Core Finance & ML Endpoints (Protected) ----------------

@app.get("/api/categories")
def get_categories(current_user: Dict[str, Any] = Depends(get_current_user)):
    return {
        "expense": EXPENSE_CATEGORIES,
        "income": INCOME_CATEGORIES,
    }


@app.get("/api/transactions", response_model=List[TransactionOut])
def list_transactions(
    month: Optional[str] = Query(None, description="Filter by YYYY-MM"),
    category: Optional[str] = Query(None),
    tx_type: Optional[str] = Query(None, alias="type"),
    search: Optional[str] = Query(None),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    all_tx = _flag_anomalies(fetch_user_transactions(current_user["id"]))
    results = []
    for tx in all_tx:
        if month and not tx["date"].startswith(month):
            continue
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

    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        """
        INSERT INTO transactions (user_id, date, description, amount, type, category, payment_method, ml_confidence)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            current_user["id"],
            payload.date,
            payload.description.strip(),
            payload.amount,
            payload.type,
            category,
            payload.payment_method,
            ml_confidence,
        ),
    )
    new_id = cur.lastrowid
    conn.commit()
    conn.close()

    all_tx = _flag_anomalies(fetch_user_transactions(current_user["id"]))
    for tx in all_tx:
        if tx["id"] == new_id:
            return tx
    raise HTTPException(status_code=500, detail="Không thể tạo giao dịch.")


@app.delete("/api/transactions/{tx_id}")
def delete_transaction(
    tx_id: int,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        "DELETE FROM transactions WHERE id = ? AND user_id = ?",
        (tx_id, current_user["id"]),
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


@app.get("/api/ml/metrics")
def get_ml_metrics(current_user: Dict[str, Any] = Depends(get_current_user)):
    return categorizer.metrics


@app.post("/api/ml/retrain")
def retrain_ml_model(current_user: Dict[str, Any] = Depends(get_current_user)):
    metrics = categorizer.train(fetch_user_transactions(current_user["id"]))
    return {"status": "retrained", "metrics": metrics}


@app.get("/api/analytics/summary")
def get_analytics_summary(
    month: Optional[str] = Query(None, description="YYYY-MM or empty for all"),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    all_tx = _flag_anomalies(fetch_user_transactions(current_user["id"]))
    months = sorted(list({tx["date"][:7] for tx in all_tx}))

    filtered = [tx for tx in all_tx if (not month or month == "all" or tx["date"].startswith(month))]

    total_income = sum(tx["amount"] for tx in filtered if tx["type"] == "income")
    total_expense = sum(tx["amount"] for tx in filtered if tx["type"] == "expense")
    net_balance = total_income - total_expense
    savings_rate = round((net_balance / total_income) * 100, 1) if total_income > 0 else 0.0

    dates = sorted({tx["date"] for tx in filtered if tx["type"] == "expense"})
    active_days = max(len(dates), 1)
    avg_daily_expense = round(total_expense / active_days, 0)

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

    anomalies = [tx for tx in filtered if tx["is_anomaly"]]

    return {
        "available_months": months,
        "selected_month": month or "all",
        "total_income": total_income,
        "total_expense": total_expense,
        "net_balance": net_balance,
        "savings_rate": savings_rate,
        "avg_daily_expense": avg_daily_expense,
        "transaction_count": len(filtered),
        "top_category": top_category,
        "top_category_amount": top_category_amount,
        "mom_expense_change": mom_change,
        "anomaly_count": len(anomalies),
        "anomalies": anomalies,
    }


@app.get("/api/analytics/monthly")
def get_monthly_cashflow(current_user: Dict[str, Any] = Depends(get_current_user)):
    all_tx = fetch_user_transactions(current_user["id"])
    monthly: Dict[str, Dict[str, float]] = defaultdict(lambda: {"income": 0.0, "expense": 0.0})
    for tx in all_tx:
        m = tx["date"][:7]
        monthly[m][tx["type"]] += tx["amount"]

    result = []
    for m in sorted(monthly.keys()):
        inc = monthly[m]["income"]
        exp = monthly[m]["expense"]
        result.append(
            {
                "month": m,
                "income": inc,
                "expense": exp,
                "savings": inc - exp,
                "savings_rate": round(((inc - exp) / inc) * 100, 1) if inc > 0 else 0.0,
            }
        )
    return result


@app.get("/api/analytics/categories")
def get_category_breakdown(
    month: Optional[str] = Query(None),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    all_tx = fetch_user_transactions(current_user["id"])
    filtered = [
        tx
        for tx in all_tx
        if tx["type"] == "expense" and (not month or month == "all" or tx["date"].startswith(month))
    ]

    conn = get_connection()
    budget_rows = conn.execute(
        "SELECT category, monthly_limit FROM budgets WHERE user_id = ?",
        (current_user["id"],),
    ).fetchall()
    conn.close()
    budgets = {r["category"]: r["monthly_limit"] for r in budget_rows}

    month_count = len({tx["date"][:7] for tx in all_tx}) if (not month or month == "all") else 1
    month_count = max(month_count, 1)

    totals: Dict[str, float] = defaultdict(float)
    counts: Dict[str, int] = defaultdict(int)
    for tx in filtered:
        totals[tx["category"]] += tx["amount"]
        counts[tx["category"]] += 1

    grand_total = sum(totals.values())
    breakdown = []
    for cat in EXPENSE_CATEGORIES:
        spent = totals.get(cat, 0.0)
        limit = budgets.get(cat, 0.0) * month_count
        pct_of_total = round((spent / grand_total) * 100, 1) if grand_total > 0 else 0.0
        utilization = round((spent / limit) * 100, 1) if limit > 0 else 0.0
        breakdown.append(
            {
                "category": cat,
                "amount": spent,
                "count": counts.get(cat, 0),
                "percentage": pct_of_total,
                "budget_limit": limit,
                "monthly_limit": budgets.get(cat, 0.0),
                "utilization": utilization,
                "status": "over" if utilization > 100 else ("warning" if utilization >= 80 else "ok"),
            }
        )

    breakdown.sort(key=lambda x: x["amount"], reverse=True)
    return breakdown


@app.put("/api/budgets")
def update_budget(
    payload: BudgetUpdate,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    conn = get_connection()
    conn.execute(
        """
        INSERT INTO budgets (user_id, category, monthly_limit) VALUES (?, ?, ?)
        ON CONFLICT(user_id, category) DO UPDATE SET monthly_limit = excluded.monthly_limit
        """,
        (current_user["id"], payload.category, payload.monthly_limit),
    )
    conn.commit()
    conn.close()
    return {"updated": True, "category": payload.category, "monthly_limit": payload.monthly_limit}


@app.post("/api/transactions/import-csv")
async def import_csv(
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
            detail="CSV cần có ít nhất các cột: date, description, amount (tùy chọn: type, category, payment_method)",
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
            INSERT INTO transactions (user_id, date, description, amount, type, category, payment_method, ml_confidence)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (current_user["id"], tx_date, desc, amount, tx_type, category, payment_method, ml_conf),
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
    month: Optional[str] = Query(None),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    all_tx = fetch_user_transactions(current_user["id"])
    filtered = [tx for tx in all_tx if (not month or month == "all" or tx["date"].startswith(month))]

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["date", "description", "amount", "type", "category", "payment_method", "ml_confidence"])
    for tx in filtered:
        writer.writerow([
            tx["date"],
            tx["description"],
            tx["amount"],
            tx["type"],
            tx["category"],
            tx["payment_method"],
            tx["ml_confidence"] if tx["ml_confidence"] is not None else "",
        ])

    output.seek(0)
    filename = f"transactions_{month or 'all'}.csv"
    return StreamingResponse(
        iter([output.getvalue().encode("utf-8-sig")]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.post("/api/demo/reset")
def reset_demo(current_user: Dict[str, Any] = Depends(get_current_user)):
    count = reset_demo_data(current_user["id"])
    metrics = categorizer.train(fetch_user_transactions(current_user["id"]))
    return {"reset": True, "transactions_seeded": count, "metrics": metrics}
