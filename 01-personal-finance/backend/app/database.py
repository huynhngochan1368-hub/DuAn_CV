import sqlite3
from pathlib import Path
from typing import List, Dict, Any, Optional

from .auth import hash_password

DB_PATH = Path(__file__).resolve().parent.parent / "finance.db"

DEMO_EMAIL = "demo@finpulse.vn"
DEMO_PASSWORD = "123456"
DEMO_FULL_NAME = "Sinh viên Demo"

EXPENSE_CATEGORIES = [
    "Ăn uống",
    "Di chuyển",
    "Nhà ở & Tiện ích",
    "Học tập",
    "Mua sắm",
    "Giải trí",
    "Sức khỏe",
]

INCOME_CATEGORIES = [
    "Lương & Thực tập",
    "Trợ cấp & Học bổng",
    "Thu nhập phụ",
]

DEFAULT_BUDGETS = {
    "Ăn uống": 2800000,
    "Di chuyển": 700000,
    "Nhà ở & Tiện ích": 2500000,
    "Học tập": 900000,
    "Mua sắm": 1000000,
    "Giải trí": 600000,
    "Sức khỏe": 500000,
}

SEED_TRANSACTIONS = [
    # --- 2026-09 ---
    ("2026-09-01", "Trợ cấp gia đình tháng 9", 4000000, "income", "Trợ cấp & Học bổng", "Chuyển khoản", 0.96),
    ("2026-09-02", "Đóng tiền phòng trọ tháng 9", 2100000, "expense", "Nhà ở & Tiện ích", "Chuyển khoản", 0.98),
    ("2026-09-03", "Cơm tấm sườn bì chả", 45000, "expense", "Ăn uống", "Tiền mặt", 0.95),
    ("2026-09-05", "Đổ xăng xe máy đầy bình", 75000, "expense", "Di chuyển", "Tiền mặt", 0.94),
    ("2026-09-06", "Mua sách Python for Data Analysis", 285000, "expense", "Học tập", "Chuyển khoản", 0.92),
    ("2026-09-08", "Trà sữa Phúc Long cùng bạn", 65000, "expense", "Ăn uống", "Ví điện tử", 0.93),
    ("2026-09-10", "Tiền điện nước internet phòng trọ", 320000, "expense", "Nhà ở & Tiện ích", "Chuyển khoản", 0.97),
    ("2026-09-12", "Lương dạy gia sư Toán tuần 1-2", 1800000, "income", "Thu nhập phụ", "Chuyển khoản", 0.91),
    ("2026-09-14", "Bún bò Huế sáng", 40000, "expense", "Ăn uống", "Tiền mặt", 0.96),
    ("2026-09-16", "Xem phim CGV cuối tuần", 130000, "expense", "Giải trí", "Ví điện tử", 0.95),
    ("2026-09-18", "GrabBike đi thư viện trường", 32000, "expense", "Di chuyển", "Ví điện tử", 0.96),
    ("2026-09-20", "Đi siêu thị Coopmart mua đồ ăn", 420000, "expense", "Ăn uống", "Chuyển khoản", 0.89),
    ("2026-09-22", "Mua áo thun Uniqlo", 299000, "expense", "Mua sắm", "Chuyển khoản", 0.94),
    ("2026-09-25", "Mua thuốc cảm cúm Pharmacity", 115000, "expense", "Sức khỏe", "Tiền mặt", 0.95),
    ("2026-09-27", "Lẩu Haidilao sinh nhật bạn", 520000, "expense", "Ăn uống", "Chuyển khoản", 0.88),
    ("2026-09-29", "Lương dạy gia sư Toán tuần 3-4", 1800000, "income", "Thu nhập phụ", "Chuyển khoản", 0.91),

    # --- 2026-10 ---
    ("2026-10-01", "Trợ cấp gia đình tháng 10", 4000000, "income", "Trợ cấp & Học bổng", "Chuyển khoản", 0.96),
    ("2026-10-02", "Tiền thuê trọ tháng 10", 2100000, "expense", "Nhà ở & Tiện ích", "Chuyển khoản", 0.98),
    ("2026-10-04", "Phở bò tái nạm", 50000, "expense", "Ăn uống", "Tiền mặt", 0.96),
    ("2026-10-05", "Đăng ký khóa học SQL & Power BI Udemy", 349000, "expense", "Học tập", "Thẻ ngân hàng", 0.95),
    ("2026-10-07", "Vé xe buýt tháng sinh viên", 135000, "expense", "Di chuyển", "Tiền mặt", 0.93),
    ("2026-10-09", "Cà phê Highlands học nhóm", 55000, "expense", "Ăn uống", "Ví điện tử", 0.94),
    ("2026-10-11", "Tiền điện nước tháng 10", 340000, "expense", "Nhà ở & Tiện ích", "Chuyển khoản", 0.97),
    ("2026-10-14", "Mua chuột không dây Logitech Shopee", 450000, "expense", "Mua sắm", "Ví điện tử", 0.91),
    ("2026-10-15", "Lương làm thêm part-time quán cafe", 2200000, "income", "Lương & Thực tập", "Chuyển khoản", 0.93),
    ("2026-10-17", "Đi ăn bún đậu mắm tôm", 75000, "expense", "Ăn uống", "Tiền mặt", 0.95),
    ("2026-10-19", "Đóng tiền tập gym tháng 10", 350000, "expense", "Sức khỏe", "Chuyển khoản", 0.96),
    ("2026-10-21", "Spotify Premium & Netflix share", 95000, "expense", "Giải trí", "Thẻ ngân hàng", 0.94),
    ("2026-10-23", "Đi chợ mua rau thịt nấu ăn", 380000, "expense", "Ăn uống", "Tiền mặt", 0.92),
    ("2026-10-25", "Thay nhớt và sửa xe máy", 180000, "expense", "Di chuyển", "Tiền mặt", 0.93),
    ("2026-10-28", "Đặt GrabFood bánh mì và trà đào", 68000, "expense", "Ăn uống", "Ví điện tử", 0.95),
    ("2026-10-30", "Thưởng dự án freelance làm dashboard", 1500000, "income", "Thu nhập phụ", "Chuyển khoản", 0.90),

    # --- 2026-11 ---
    ("2026-11-01", "Trợ cấp gia đình tháng 11", 4000000, "income", "Trợ cấp & Học bổng", "Chuyển khoản", 0.96),
    ("2026-11-02", "Tiền phòng trọ tháng 11", 2100000, "expense", "Nhà ở & Tiện ích", "Chuyển khoản", 0.98),
    ("2026-11-03", "Cơm bình dân trưa ở canteen", 35000, "expense", "Ăn uống", "Tiền mặt", 0.96),
    ("2026-11-05", "In ấn tài liệu đồ án môn học", 85000, "expense", "Học tập", "Tiền mặt", 0.93),
    ("2026-11-07", "Đổ xăng xe máy", 80000, "expense", "Di chuyển", "Tiền mặt", 0.95),
    ("2026-11-10", "Tiền điện nước wifi tháng 11", 310000, "expense", "Nhà ở & Tiện ích", "Chuyển khoản", 0.97),
    ("2026-11-11", "Săn sale 11.11 Shopee mua giày sneaker", 890000, "expense", "Mua sắm", "Ví điện tử", 0.92),
    ("2026-11-14", "Học bổng khuyến khích học tập", 2500000, "income", "Trợ cấp & Học bổng", "Chuyển khoản", 0.94),
    ("2026-11-15", "Lương part-time tháng 11", 2300000, "income", "Lương & Thực tập", "Chuyển khoản", 0.93),
    ("2026-11-17", "Đi ăn nướng BBQ cuối tuần", 280000, "expense", "Ăn uống", "Chuyển khoản", 0.94),
    ("2026-11-19", "Đóng phí tập gym tháng 11", 350000, "expense", "Sức khỏe", "Chuyển khoản", 0.96),
    ("2026-11-21", "Đi chơi bowling và karaoke với lớp", 240000, "expense", "Giải trí", "Chuyển khoản", 0.93),
    ("2026-11-23", "Siêu thị Bách Hóa Xanh mua thực phẩm", 460000, "expense", "Ăn uống", "Chuyển khoản", 0.91),
    ("2026-11-26", "Xanh SM đi hội thảo Data Science", 64000, "expense", "Di chuyển", "Ví điện tử", 0.92),
    ("2026-11-28", "Mua bàn phím cơ phục vụ lập trình", 780000, "expense", "Mua sắm", "Chuyển khoản", 0.89),

    # --- 2026-12 ---
    ("2026-12-01", "Trợ cấp gia đình tháng 12", 4000000, "income", "Trợ cấp & Học bổng", "Chuyển khoản", 0.96),
    ("2026-12-02", "Đóng tiền phòng trọ tháng 12", 2100000, "expense", "Nhà ở & Tiện ích", "Chuyển khoản", 0.98),
    ("2026-12-03", "Bánh mì thịt và cà phê sữa đá", 42000, "expense", "Ăn uống", "Tiền mặt", 0.96),
    ("2026-12-04", "Đổ xăng A95 đầy bình", 85000, "expense", "Di chuyển", "Tiền mặt", 0.95),
    ("2026-12-05", "Mua tài khoản DataCamp ôn phỏng vấn", 490000, "expense", "Học tập", "Thẻ ngân hàng", 0.94),
    ("2026-12-06", "Đi siêu thị WinMart mua đồ ăn tuần", 410000, "expense", "Ăn uống", "Chuyển khoản", 0.91),
    ("2026-12-07", "Tiền điện nước internet tháng 12", 335000, "expense", "Nhà ở & Tiện ích", "Chuyển khoản", 0.97),
    ("2026-12-08", "GrabBike đi phỏng vấn thực tập", 48000, "expense", "Di chuyển", "Ví điện tử", 0.95),
    ("2026-12-09", "Mua áo sơ mi đi phỏng vấn thực tập", 420000, "expense", "Mua sắm", "Chuyển khoản", 0.93),
    ("2026-12-10", "Lương part-time + thưởng tháng 12", 2600000, "income", "Lương & Thực tập", "Chuyển khoản", 0.93),
    ("2026-12-10", "Tiệc buffet liên hoan CLB Data (bất thường)", 1350000, "expense", "Ăn uống", "Chuyển khoản", 0.88),
    ("2026-12-11", "Khám răng định kỳ nha khoa", 450000, "expense", "Sức khỏe", "Chuyển khoản", 0.95),
    ("2026-12-12", "Vé xem phim rạp Lotte Cinema", 145000, "expense", "Giải trí", "Ví điện tử", 0.95),
    ("2026-12-12", "Cơm gà xối mỡ tối", 48000, "expense", "Ăn uống", "Tiền mặt", 0.96),
    ("2026-12-13", "Trà sữa Koi Thé & bánh ngọt", 78000, "expense", "Ăn uống", "Ví điện tử", 0.94),
]


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def seed_user_budgets(conn: sqlite3.Connection, user_id: int) -> None:
    conn.executemany(
        """
        INSERT OR IGNORE INTO budgets (user_id, category, monthly_limit)
        VALUES (?, ?, ?)
        """,
        [(user_id, cat, limit) for cat, limit in DEFAULT_BUDGETS.items()],
    )


def seed_user_demo_transactions(conn: sqlite3.Connection, user_id: int) -> int:
    conn.executemany(
        """
        INSERT INTO transactions (user_id, date, description, amount, type, category, payment_method, ml_confidence)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        [(user_id, *row) for row in SEED_TRANSACTIONS],
    )
    return len(SEED_TRANSACTIONS)


def init_db() -> None:
    conn = get_connection()
    cur = conn.cursor()

    # Check if legacy schema (transactions without user_id) exists and upgrade cleanly
    tx_cols = [r["name"] for r in cur.execute("PRAGMA table_info(transactions)").fetchall()]
    if tx_cols and "user_id" not in tx_cols:
        cur.execute("DROP TABLE IF EXISTS transactions")
        cur.execute("DROP TABLE IF EXISTS budgets")

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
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
            category TEXT NOT NULL,
            monthly_limit REAL NOT NULL,
            PRIMARY KEY (user_id, category),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
        """
    )

    # Ensure demo user exists
    demo_row = cur.execute("SELECT id FROM users WHERE email = ?", (DEMO_EMAIL,)).fetchone()
    if not demo_row:
        cur.execute(
            "INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)",
            (DEMO_FULL_NAME, DEMO_EMAIL, hash_password(DEMO_PASSWORD)),
        )
        demo_id = cur.lastrowid
        seed_user_budgets(conn, demo_id)
        seed_user_demo_transactions(conn, demo_id)

    conn.commit()
    conn.close()


def create_user(
    full_name: str, email: str, password: str, seed_demo: bool = True
) -> Dict[str, Any]:
    normalized_email = email.strip().lower()
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        "INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)",
        (full_name.strip(), normalized_email, hash_password(password)),
    )
    user_id = cur.lastrowid
    seed_user_budgets(conn, user_id)
    if seed_demo:
        seed_user_demo_transactions(conn, user_id)
    conn.commit()
    row = cur.execute(
        "SELECT id, full_name, email, created_at FROM users WHERE id = ?",
        (user_id,),
    ).fetchone()
    conn.close()
    return dict(row)


def get_user_by_email(email: str) -> Optional[Dict[str, Any]]:
    conn = get_connection()
    row = conn.execute(
        "SELECT id, full_name, email, password_hash, created_at FROM users WHERE email = ?",
        (email.strip().lower(),),
    ).fetchone()
    conn.close()
    return dict(row) if row else None


def get_user_by_id(user_id: int) -> Optional[Dict[str, Any]]:
    conn = get_connection()
    row = conn.execute(
        "SELECT id, full_name, email, created_at FROM users WHERE id = ?",
        (user_id,),
    ).fetchone()
    conn.close()
    return dict(row) if row else None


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


def fetch_user_transactions(user_id: int) -> List[Dict[str, Any]]:
    conn = get_connection()
    rows = conn.execute(
        "SELECT id, date, description, amount, type, category, payment_method, ml_confidence "
        "FROM transactions WHERE user_id = ? ORDER BY date DESC, id DESC",
        (user_id,),
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def fetch_all_transactions() -> List[Dict[str, Any]]:
    conn = get_connection()
    rows = conn.execute(
        "SELECT id, date, description, amount, type, category, payment_method, ml_confidence "
        "FROM transactions ORDER BY date DESC, id DESC"
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]
