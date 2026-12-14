import os
import secrets
import sqlite3
from pathlib import Path
from typing import List, Dict, Any, Optional, Sequence

from .auth import hash_password

DB_PATH = Path(__file__).resolve().parent.parent / "finance.db"
DATABASE_URL = os.environ.get("DATABASE_URL", "").strip()
USE_POSTGRES = DATABASE_URL.startswith("postgres://") or DATABASE_URL.startswith("postgresql://")

if USE_POSTGRES:
    import psycopg
    from psycopg.rows import dict_row

ADMIN_EMAIL = "admin@soquy.vn"
ADMIN_PASSWORD = "admin123"
ADMIN_FULL_NAME = "Quản trị viên"

DEMO_EMAIL = "demo@soquy.vn"
DEMO_PASSWORD = "123456"
DEMO_FULL_NAME = "Nguyễn Minh Anh"

EXPENSE_CATEGORIES = [
    "Ăn uống",
    "Du lịch",
    "Nhà ở & Tiện ích",
    "Di chuyển",
    "Mua sắm",
    "Học tập & Công việc",
    "Giải trí & Hẹn hò",
    "Sức khỏe",
    "Hóa đơn & Khác",
]

INCOME_CATEGORIES = [
    "Lương & Thực tập",
    "Trợ cấp & Học bổng",
    "Thu nhập phụ",
]

DEFAULT_BUDGETS = {cat: 0.0 for cat in EXPENSE_CATEGORIES}

SEED_TRANSACTIONS = [
    ("2026-10-01", "Trợ cấp gia đình tháng 10", 4000000, "income", "personal", "Mình", "Trợ cấp & Học bổng", "Chuyển khoản", 0.96),
    ("2026-10-02", "Tiền thuê trọ tháng 10", 2100000, "expense", "personal", "Mình", "Nhà ở & Tiện ích", "Chuyển khoản", 0.98),
    ("2026-10-04", "Phở bò tái nạm", 50000, "expense", "personal", "Mình", "Ăn uống", "Tiền mặt", 0.96),
    ("2026-10-05", "Đăng ký khóa học SQL & Power BI Udemy", 349000, "expense", "personal", "Mình", "Học tập & Công việc", "Thẻ ngân hàng", 0.95),
    ("2026-10-07", "Vé xe buýt tháng sinh viên", 135000, "expense", "personal", "Mình", "Di chuyển", "Tiền mặt", 0.93),
    ("2026-10-11", "Tiền điện nước tháng 10", 340000, "expense", "personal", "Mình", "Nhà ở & Tiện ích", "Chuyển khoản", 0.97),
    ("2026-10-15", "Lương part-time quán cafe", 2200000, "income", "personal", "Mình", "Lương & Thực tập", "Chuyển khoản", 0.93),
    ("2026-10-19", "Đóng tiền tập gym tháng 10", 350000, "expense", "personal", "Mình", "Sức khỏe", "Chuyển khoản", 0.96),
    ("2026-10-23", "Đi chợ mua rau thịt nấu ăn", 380000, "expense", "personal", "Mình", "Ăn uống", "Tiền mặt", 0.92),

    ("2026-11-01", "Trợ cấp gia đình tháng 11", 4000000, "income", "personal", "Mình", "Trợ cấp & Học bổng", "Chuyển khoản", 0.96),
    ("2026-11-02", "Tiền phòng trọ tháng 11", 2100000, "expense", "personal", "Mình", "Nhà ở & Tiện ích", "Chuyển khoản", 0.98),
    ("2026-11-05", "In ấn tài liệu đồ án môn học", 85000, "expense", "personal", "Mình", "Học tập & Công việc", "Tiền mặt", 0.93),
    ("2026-11-07", "Đổ xăng xe máy", 80000, "expense", "personal", "Mình", "Di chuyển", "Tiền mặt", 0.95),
    ("2026-11-10", "Tiền điện nước wifi tháng 11", 310000, "expense", "personal", "Mình", "Nhà ở & Tiện ích", "Chuyển khoản", 0.97),
    ("2026-11-11", "Săn sale 11.11 Shopee mua giày sneaker", 890000, "expense", "personal", "Mình", "Mua sắm", "Ví điện tử", 0.92),
    ("2026-11-14", "Học bổng khuyến khích học tập", 2500000, "income", "personal", "Mình", "Trợ cấp & Học bổng", "Chuyển khoản", 0.94),
    ("2026-11-15", "Lương part-time tháng 11", 2300000, "income", "personal", "Mình", "Lương & Thực tập", "Chuyển khoản", 0.93),
    ("2026-11-23", "Siêu thị Bách Hóa Xanh mua thực phẩm", 460000, "expense", "personal", "Mình", "Ăn uống", "Chuyển khoản", 0.91),

    ("2026-12-01", "Trợ cấp gia đình tháng 12", 4000000, "income", "personal", "Mình", "Trợ cấp & Học bổng", "Chuyển khoản", 0.96),
    ("2026-12-02", "Đóng tiền phòng trọ tháng 12", 2100000, "expense", "personal", "Mình", "Nhà ở & Tiện ích", "Chuyển khoản", 0.98),
    ("2026-12-03", "Bánh mì thịt và cà phê sữa đá", 42000, "expense", "personal", "Mình", "Ăn uống", "Tiền mặt", 0.96),
    ("2026-12-04", "Đổ xăng A95 đầy bình", 85000, "expense", "personal", "Mình", "Di chuyển", "Tiền mặt", 0.95),
    ("2026-12-05", "Mua tài khoản DataCamp ôn phỏng vấn", 490000, "expense", "personal", "Mình", "Học tập & Công việc", "Thẻ ngân hàng", 0.94),
    ("2026-12-06", "Đi siêu thị WinMart mua đồ ăn tuần", 410000, "expense", "personal", "Mình", "Ăn uống", "Chuyển khoản", 0.91),
    ("2026-12-07", "Tiền điện nước internet tháng 12", 335000, "expense", "personal", "Mình", "Nhà ở & Tiện ích", "Chuyển khoản", 0.97),
    ("2026-12-08", "GrabBike đi phỏng vấn thực tập", 48000, "expense", "personal", "Mình", "Di chuyển", "Ví điện tử", 0.95),
    ("2026-12-10", "Lương part-time + thưởng tháng 12", 2600000, "income", "personal", "Mình", "Lương & Thực tập", "Chuyển khoản", 0.93),
    ("2026-12-10", "Tiệc buffet liên hoan CLB", 1350000, "expense", "personal", "Mình", "Ăn uống", "Chuyển khoản", 0.88),
    ("2026-12-11", "Khám răng định kỳ nha khoa", 450000, "expense", "personal", "Mình", "Sức khỏe", "Chuyển khoản", 0.95),
    ("2026-12-12", "Cơm gà xối mỡ tối", 48000, "expense", "personal", "Mình", "Ăn uống", "Tiền mặt", 0.96),

    ("2026-11-01", "Góp quỹ cặp đôi tháng 11", 1500000, "income", "couple", "Mình", "Thu nhập phụ", "Chuyển khoản", 0.90),
    ("2026-11-01", "Góp quỹ cặp đôi tháng 11", 1500000, "income", "couple", "Người ấy", "Thu nhập phụ", "Chuyển khoản", 0.90),
    ("2026-11-06", "Ăn lẩu Haidilao cuối tuần", 680000, "expense", "couple", "Quỹ chung", "Ăn uống", "Chuyển khoản", 0.92),
    ("2026-11-12", "Xem phim CGV & bắp nước", 260000, "expense", "couple", "Quỹ chung", "Giải trí & Hẹn hò", "Ví điện tử", 0.95),
    ("2026-11-19", "Cà phê học bài cùng nhau", 125000, "expense", "couple", "Quỹ chung", "Ăn uống", "Ví điện tử", 0.94),
    ("2026-11-26", "Đi du lịch Vũng Tàu 2 ngày 1 đêm", 950000, "expense", "couple", "Quỹ chung", "Du lịch", "Chuyển khoản", 0.95),

    ("2026-12-01", "Góp quỹ cặp đôi tháng 12", 1500000, "income", "couple", "Mình", "Thu nhập phụ", "Chuyển khoản", 0.90),
    ("2026-12-01", "Góp quỹ cặp đôi tháng 12", 1500000, "income", "couple", "Người ấy", "Thu nhập phụ", "Chuyển khoản", 0.90),
    ("2026-12-05", "Đi ăn nướng BBQ tối thứ 7", 540000, "expense", "couple", "Quỹ chung", "Ăn uống", "Chuyển khoản", 0.94),
    ("2026-12-09", "Mua quà kỷ niệm 2 đứa", 420000, "expense", "couple", "Quỹ chung", "Mua sắm", "Chuyển khoản", 0.91),
    ("2026-12-12", "Vé xem phim Lotte Cinema", 240000, "expense", "couple", "Quỹ chung", "Giải trí & Hẹn hò", "Ví điện tử", 0.95),
    ("2026-12-13", "Đặt homestay đi du lịch Đà Lạt", 1200000, "expense", "couple", "Quỹ chung", "Du lịch", "Chuyển khoản", 0.96),
    ("2026-12-13", "Trà sữa & bánh ngọt", 110000, "expense", "couple", "Quỹ chung", "Ăn uống", "Ví điện tử", 0.94),
]


class _PgCursorWrapper:
    """Thin adapter so PostgreSQL (psycopg) matches the sqlite3 cursor interface used in app."""

    def __init__(self, pg_cursor):
        self._cur = pg_cursor
        self.lastrowid: Optional[int] = None

    @property
    def rowcount(self) -> int:
        return self._cur.rowcount

    @staticmethod
    def _adapt_sql(sql: str) -> str:
        adapted = sql.replace("?", "%s")
        # Convert SQLite's INSERT OR IGNORE into PostgreSQL ON CONFLICT DO NOTHING
        if "INSERT OR IGNORE INTO" in adapted.upper():
            adapted = adapted.replace("INSERT OR IGNORE INTO", "INSERT INTO")
            adapted = adapted.replace("insert or ignore into", "INSERT INTO")
            adapted = adapted.rstrip().rstrip(";") + " ON CONFLICT DO NOTHING"
        return adapted

    def execute(self, sql: str, params: Sequence[Any] = ()):
        adapted = self._adapt_sql(sql)
        upper = adapted.lstrip().upper()
        needs_id = (
            upper.startswith("INSERT INTO")
            and "RETURNING" not in upper
            and "ON CONFLICT" not in upper
            and any(
                tbl in upper
                for tbl in (
                    "INTO USERS ",
                    "INTO TRANSACTIONS ",
                    "INTO DAILY_CHECKINS ",
                    "INTO CONTACT_MESSAGES ",
                    "INTO COUPLE_GROUPS ",
                )
            )
        )
        if needs_id:
            adapted = adapted.rstrip().rstrip(";") + " RETURNING id"

        self._cur.execute(adapted, params if params else None)
        if needs_id:
            row = self._cur.fetchone()
            self.lastrowid = int(row["id"]) if row and "id" in row else None
        return self

    def executemany(self, sql: str, seq_of_params: Sequence[Sequence[Any]]):
        adapted = self._adapt_sql(sql)
        self._cur.executemany(adapted, seq_of_params)
        return self

    def fetchone(self):
        return self._cur.fetchone()

    def fetchall(self):
        return self._cur.fetchall()


class _PgConnectionWrapper:
    def __init__(self, pg_conn):
        self._conn = pg_conn

    def cursor(self) -> _PgCursorWrapper:
        return _PgCursorWrapper(self._conn.cursor(row_factory=dict_row))

    def execute(self, sql: str, params: Sequence[Any] = ()):
        cur = self.cursor()
        return cur.execute(sql, params)

    def executemany(self, sql: str, seq_of_params: Sequence[Sequence[Any]]):
        cur = self.cursor()
        return cur.executemany(sql, seq_of_params)

    def commit(self) -> None:
        self._conn.commit()

    def close(self) -> None:
        self._conn.close()


def get_connection():
    if USE_POSTGRES:
        pg_conn = psycopg.connect(DATABASE_URL)
        return _PgConnectionWrapper(pg_conn)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def seed_user_budgets(conn, user_id: int) -> None:
    rows = []
    for fund_type in ("personal", "couple"):
        for cat, limit in DEFAULT_BUDGETS.items():
            rows.append((user_id, fund_type, cat, limit))
    conn.executemany(
        """
        INSERT OR IGNORE INTO budgets (user_id, fund_type, category, monthly_limit)
        VALUES (?, ?, ?, ?)
        """,
        rows,
    )


def seed_user_demo_transactions(conn, user_id: int) -> int:
    conn.executemany(
        """
        INSERT INTO transactions (
            user_id, date, description, amount, type, fund_type, contributor, category, payment_method, ml_confidence
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        [(user_id, *row) for row in SEED_TRANSACTIONS],
    )
    return len(SEED_TRANSACTIONS)


def _init_postgres(conn) -> None:
    cur = conn.cursor()
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            full_name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user', 'admin')),
            coins INTEGER NOT NULL DEFAULT 0,
            points INTEGER NOT NULL DEFAULT 0,
            streak_days INTEGER NOT NULL DEFAULT 0,
            last_checkin_date TEXT,
            created_at TIMESTAMPTZ DEFAULT NOW()
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS transactions (
            id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            date TEXT NOT NULL,
            description TEXT NOT NULL,
            amount DOUBLE PRECISION NOT NULL,
            type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
            fund_type TEXT NOT NULL DEFAULT 'personal' CHECK(fund_type IN ('personal', 'couple')),
            contributor TEXT NOT NULL DEFAULT 'Mình',
            category TEXT NOT NULL,
            payment_method TEXT NOT NULL DEFAULT 'Chuyển khoản',
            ml_confidence DOUBLE PRECISION,
            created_at TIMESTAMPTZ DEFAULT NOW()
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS budgets (
            user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            fund_type TEXT NOT NULL DEFAULT 'personal' CHECK(fund_type IN ('personal', 'couple')),
            category TEXT NOT NULL,
            monthly_limit DOUBLE PRECISION NOT NULL DEFAULT 0,
            PRIMARY KEY (user_id, fund_type, category)
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS daily_checkins (
            id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            checkin_date TEXT NOT NULL,
            coins_earned INTEGER NOT NULL DEFAULT 10,
            created_at TIMESTAMPTZ DEFAULT NOW(),
            UNIQUE(user_id, checkin_date)
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS claimed_missions (
            user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            mission_key TEXT NOT NULL,
            claim_date TEXT NOT NULL,
            PRIMARY KEY (user_id, mission_key, claim_date)
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS unlocked_badges (
            user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            badge_key TEXT NOT NULL,
            unlocked_at TIMESTAMPTZ DEFAULT NOW(),
            PRIMARY KEY (user_id, badge_key)
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS contact_messages (
            id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            full_name TEXT NOT NULL,
            email TEXT NOT NULL,
            subject TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at TIMESTAMPTZ DEFAULT NOW()
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS couple_groups (
            id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            invite_code TEXT NOT NULL UNIQUE,
            user1_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            user2_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
            invited_email TEXT,
            status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'active')),
            created_at TIMESTAMPTZ DEFAULT NOW()
        )
        """
    )
    # Performance indexes on foreign keys & hot filters
    cur.execute("CREATE INDEX IF NOT EXISTS idx_tx_user_fund_date ON transactions (user_id, fund_type, date DESC)")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_couple_u1 ON couple_groups (user1_id)")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_couple_u2 ON couple_groups (user2_id)")


def _init_sqlite(conn) -> None:
    cur = conn.cursor()
    user_cols = [r["name"] for r in cur.execute("PRAGMA table_info(users)").fetchall()]
    tx_cols = [r["name"] for r in cur.execute("PRAGMA table_info(transactions)").fetchall()]
    budget_cols = [r["name"] for r in cur.execute("PRAGMA table_info(budgets)").fetchall()]

    if (user_cols and "role" not in user_cols) or (tx_cols and "fund_type" not in tx_cols) or (budget_cols and "fund_type" not in budget_cols):
        cur.execute("DROP TABLE IF EXISTS transactions")
        cur.execute("DROP TABLE IF EXISTS budgets")
        cur.execute("DROP TABLE IF EXISTS users")

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user', 'admin')),
            coins INTEGER NOT NULL DEFAULT 0,
            points INTEGER NOT NULL DEFAULT 0,
            streak_days INTEGER NOT NULL DEFAULT 0,
            last_checkin_date TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    user_cols = [r["name"] for r in cur.execute("PRAGMA table_info(users)").fetchall()]
    if "coins" not in user_cols:
        cur.execute("ALTER TABLE users ADD COLUMN coins INTEGER NOT NULL DEFAULT 0")
    if "points" not in user_cols:
        cur.execute("ALTER TABLE users ADD COLUMN points INTEGER NOT NULL DEFAULT 0")
    if "streak_days" not in user_cols:
        cur.execute("ALTER TABLE users ADD COLUMN streak_days INTEGER NOT NULL DEFAULT 0")
    if "last_checkin_date" not in user_cols:
        cur.execute("ALTER TABLE users ADD COLUMN last_checkin_date TEXT")

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS daily_checkins (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            checkin_date TEXT NOT NULL,
            coins_earned INTEGER NOT NULL DEFAULT 10,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, checkin_date),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS claimed_missions (
            user_id INTEGER NOT NULL,
            mission_key TEXT NOT NULL,
            claim_date TEXT NOT NULL,
            PRIMARY KEY (user_id, mission_key, claim_date),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS unlocked_badges (
            user_id INTEGER NOT NULL,
            badge_key TEXT NOT NULL,
            unlocked_at TEXT DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (user_id, badge_key),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS contact_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT NOT NULL,
            subject TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS couple_groups (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            invite_code TEXT NOT NULL UNIQUE,
            user1_id INTEGER NOT NULL,
            user2_id INTEGER,
            invited_email TEXT,
            status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'active')),
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user1_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (user2_id) REFERENCES users(id) ON DELETE CASCADE
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            date TEXT NOT NULL,
            description TEXT NOT NULL,
            amount REAL NOT NULL,
            type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
            fund_type TEXT NOT NULL DEFAULT 'personal' CHECK(fund_type IN ('personal', 'couple')),
            contributor TEXT NOT NULL DEFAULT 'Mình',
            category TEXT NOT NULL,
            payment_method TEXT NOT NULL DEFAULT 'Chuyển khoản',
            ml_confidence REAL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS budgets (
            user_id INTEGER NOT NULL,
            fund_type TEXT NOT NULL DEFAULT 'personal' CHECK(fund_type IN ('personal', 'couple')),
            category TEXT NOT NULL,
            monthly_limit REAL NOT NULL DEFAULT 0,
            PRIMARY KEY (user_id, fund_type, category),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
        """
    )


def init_db() -> None:
    conn = get_connection()
    if USE_POSTGRES:
        _init_postgres(conn)
    else:
        _init_sqlite(conn)

    cur = conn.cursor()
    admin_row = cur.execute("SELECT id FROM users WHERE email = ?", (ADMIN_EMAIL,)).fetchone()
    if not admin_row:
        cur.execute(
            "INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, 'admin')",
            (ADMIN_FULL_NAME, ADMIN_EMAIL, hash_password(ADMIN_PASSWORD)),
        )
        admin_id = cur.lastrowid
        seed_user_budgets(conn, admin_id)

    demo_row = cur.execute("SELECT id FROM users WHERE email = ?", (DEMO_EMAIL,)).fetchone()
    if not demo_row:
        cur.execute(
            """
            INSERT INTO users (full_name, email, password_hash, role, coins, points, streak_days)
            VALUES (?, ?, ?, 'user', 65, 120, 3)
            """,
            (DEMO_FULL_NAME, DEMO_EMAIL, hash_password(DEMO_PASSWORD)),
        )
        demo_id = cur.lastrowid
        seed_user_budgets(conn, demo_id)
        seed_user_demo_transactions(conn, demo_id)

    conn.commit()
    conn.close()


def _normalize_row(row) -> Dict[str, Any]:
    d = dict(row)
    if d.get("created_at") is not None and not isinstance(d["created_at"], str):
        d["created_at"] = str(d["created_at"])
    return d


def create_user(
    full_name: str, email: str, password: str, seed_demo: bool = False, role: str = "user"
) -> Dict[str, Any]:
    normalized_email = email.strip().lower()
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        "INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)",
        (full_name.strip(), normalized_email, hash_password(password), role),
    )
    user_id = cur.lastrowid
    seed_user_budgets(conn, user_id)
    if seed_demo:
        seed_user_demo_transactions(conn, user_id)
    conn.commit()
    row = cur.execute(
        "SELECT id, full_name, email, role, coins, points, streak_days, last_checkin_date, created_at FROM users WHERE id = ?",
        (user_id,),
    ).fetchone()
    conn.close()
    return _normalize_row(row)


def get_user_by_email(email: str) -> Optional[Dict[str, Any]]:
    conn = get_connection()
    row = conn.execute(
        "SELECT id, full_name, email, role, coins, points, streak_days, last_checkin_date, password_hash, created_at FROM users WHERE email = ?",
        (email.strip().lower(),),
    ).fetchone()
    conn.close()
    return _normalize_row(row) if row else None


def get_user_by_id(user_id: int) -> Optional[Dict[str, Any]]:
    conn = get_connection()
    row = conn.execute(
        "SELECT id, full_name, email, role, coins, points, streak_days, last_checkin_date, created_at FROM users WHERE id = ?",
        (user_id,),
    ).fetchone()
    conn.close()
    return _normalize_row(row) if row else None


def list_all_users_with_stats() -> List[Dict[str, Any]]:
    conn = get_connection()
    rows = conn.execute(
        """
        SELECT
            u.id,
            u.full_name,
            u.email,
            u.role,
            u.created_at,
            COUNT(t.id) AS transaction_count
        FROM users u
        LEFT JOIN transactions t ON t.user_id = u.id
        GROUP BY u.id
        ORDER BY u.id ASC
        """
    ).fetchall()
    conn.close()
    return [_normalize_row(r) for r in rows]


def update_user_role(user_id: int, role: str) -> Optional[Dict[str, Any]]:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("UPDATE users SET role = ? WHERE id = ?", (role, user_id))
    conn.commit()
    row = cur.execute(
        "SELECT id, full_name, email, role, coins, points, streak_days, last_checkin_date, created_at FROM users WHERE id = ?",
        (user_id,),
    ).fetchone()
    conn.close()
    return _normalize_row(row) if row else None


def reset_demo_data(user_id: int) -> int:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("DELETE FROM transactions WHERE user_id = ?", (user_id,))
    cur.execute("DELETE FROM budgets WHERE user_id = ?", (user_id,))
    seed_user_budgets(conn, user_id)
    count = seed_user_demo_transactions(conn, user_id)
    conn.commit()
    conn.close()
    return count


def get_active_couple_group(user_id: int) -> Optional[Dict[str, Any]]:
    conn = get_connection()
    row = conn.execute(
        """
        SELECT cg.*,
               u1.full_name AS user1_name, u1.email AS user1_email,
               u2.full_name AS user2_name, u2.email AS user2_email
        FROM couple_groups cg
        JOIN users u1 ON u1.id = cg.user1_id
        LEFT JOIN users u2 ON u2.id = cg.user2_id
        WHERE cg.status = 'active' AND (cg.user1_id = ? OR cg.user2_id = ?)
        LIMIT 1
        """,
        (user_id, user_id),
    ).fetchone()
    conn.close()
    return _normalize_row(row) if row else None


def get_pending_couple_by_owner(user_id: int) -> Optional[Dict[str, Any]]:
    conn = get_connection()
    row = conn.execute(
        """
        SELECT cg.*, u1.full_name AS user1_name, u1.email AS user1_email
        FROM couple_groups cg
        JOIN users u1 ON u1.id = cg.user1_id
        WHERE cg.status = 'pending' AND cg.user1_id = ?
        ORDER BY cg.id DESC
        LIMIT 1
        """,
        (user_id,),
    ).fetchone()
    conn.close()
    return _normalize_row(row) if row else None


def get_incoming_couple_invites(email: str) -> List[Dict[str, Any]]:
    conn = get_connection()
    rows = conn.execute(
        """
        SELECT cg.id, cg.invite_code, cg.created_at,
               u1.full_name AS inviter_name, u1.email AS inviter_email
        FROM couple_groups cg
        JOIN users u1 ON u1.id = cg.user1_id
        WHERE cg.status = 'pending' AND LOWER(cg.invited_email) = LOWER(?)
        ORDER BY cg.id DESC
        """,
        (email.strip(),),
    ).fetchall()
    conn.close()
    return [_normalize_row(r) for r in rows]


def generate_invite_code() -> str:
    digits = "".join(secrets.choice("0123456789ABCDEFGHJKLMNPQRSTUVWXYZ") for _ in range(4))
    return f"SQ-{digits}"


def get_couple_member_ids(user_id: int) -> List[int]:
    group = get_active_couple_group(user_id)
    if group and group.get("user2_id"):
        return [int(group["user1_id"]), int(group["user2_id"])]
    return [int(user_id)]


def get_couple_budget_owner_id(user_id: int) -> int:
    group = get_active_couple_group(user_id)
    if group:
        return int(group["user1_id"])
    return int(user_id)


def fetch_user_transactions(
    user_id: int, fund_type: Optional[str] = None
) -> List[Dict[str, Any]]:
    conn = get_connection()
    if fund_type == "couple":
        member_ids = get_couple_member_ids(user_id)
        placeholders = ",".join("?" for _ in member_ids)
        rows = conn.execute(
            f"""
            SELECT id, date, description, amount, type, fund_type, contributor,
                   category, payment_method, ml_confidence
            FROM transactions
            WHERE user_id IN ({placeholders}) AND fund_type = 'couple'
            ORDER BY date DESC, id DESC
            """,
            member_ids,
        ).fetchall()
    elif fund_type == "personal":
        rows = conn.execute(
            """
            SELECT id, date, description, amount, type, fund_type, contributor,
                   category, payment_method, ml_confidence
            FROM transactions
            WHERE user_id = ? AND fund_type = 'personal'
            ORDER BY date DESC, id DESC
            """,
            (user_id,),
        ).fetchall()
    else:
        rows = conn.execute(
            """
            SELECT id, date, description, amount, type, fund_type, contributor,
                   category, payment_method, ml_confidence
            FROM transactions
            WHERE user_id = ?
            ORDER BY date DESC, id DESC
            """,
            (user_id,),
        ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def fetch_all_transactions() -> List[Dict[str, Any]]:
    conn = get_connection()
    rows = conn.execute(
        """
        SELECT id, date, description, amount, type, fund_type, contributor,
               category, payment_method, ml_confidence
        FROM transactions
        ORDER BY date DESC, id DESC
        """
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]
