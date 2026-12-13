# Dự án 01: FinPulse AI — Personal Finance & Expense Tracker

Web Dashboard quản lý tài chính cá nhân kết hợp **Machine Learning (NLP Text Classification)** để tự động phân loại giao dịch tiếng Việt/Anh và **Phân tích dữ liệu (Data Analytics)** để theo dõi dòng tiền, ngân sách và phát hiện chi tiêu bất thường.

---

## Mục tiêu & Giá trị trong CV (Data Analyst / Data Scientist)

- **Authentication & Multi-User Isolation:** Đăng ký/đăng nhập tài khoản với mật khẩu mã hóa `PBKDF2-SHA256` + xác thực `JWT (HS256)`, tách biệt hoàn toàn giao dịch và ngân sách theo từng người dùng.
- **NLP & Text Classification:** Xây dựng pipeline `TF-IDF (char_wb n-gram 2–5)` + `Logistic Regression` xử lý tốt tiếng Việt có dấu, không dấu và mô tả ngắn; đánh giá bằng **5-Fold Cross-Validation** và hỗ trợ **retrain** trực tiếp từ dữ liệu người dùng.
- **Statistical Anomaly Detection:** Phát hiện các khoản chi tiêu bất thường theo từng danh mục bằng ngưỡng **Z-Score (`amount > mean + 2σ`)**.
- **ETL & Data Pipeline:** Hỗ trợ Import hàng loạt từ file `.csv` (tự động dự đoán danh mục bằng ML cho các dòng chưa gắn nhãn) và Export báo cáo `.csv` (UTF-8 BOM tương thích Excel).
- **Interactive BI Dashboard:** Trực quan hóa KPI tài chính, xu hướng dòng tiền theo tháng, cơ cấu chi tiêu, và mức độ sử dụng ngân sách theo danh mục.

---

## Cấu trúc thư mục

```text
01-personal-finance/
├── sample_transactions.csv       # File CSV mẫu để test tính năng Import + ML Auto-Tag
├── backend/
│   ├── requirements.txt
│   └── app/
│       ├── auth.py               # Mã hóa mật khẩu PBKDF2-SHA256 & tạo/xác thực JWT
│       ├── database.py           # SQLite schema (users, transactions, budgets) + dữ liệu mẫu 4 tháng
│       ├── ml_model.py           # Pipeline TF-IDF + LogisticRegression & 5-fold CV
│       ├── schemas.py            # Pydantic request/response schemas
│       └── main.py               # FastAPI REST API endpoints
└── frontend/
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── api.js
        └── components/           # KpiCards, CashflowChart, CategoryPieChart, BudgetTracker, TransactionForm, MlModelCard, TransactionTable
```

---

## Hướng dẫn cài đặt & chạy cục bộ

### 1. Chạy Backend (FastAPI + scikit-learn + SQLite)

```bash
cd 01-personal-finance/backend
python -m venv .venv

# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API docs tương tác (Swagger UI): `http://localhost:8000/docs`

### 2. Chạy Frontend (React + Vite + Tailwind CSS + Recharts)

Mở terminal thứ 2:

```bash
cd 01-personal-finance/frontend
npm install
npm run dev
```

Mở trình duyệt tại: `http://localhost:5173`

> **Tài khoản Demo có sẵn dữ liệu mẫu:**  
> Email: `demo@finpulse.vn` | Mật khẩu: `123456` (hoặc tự đăng ký tài khoản mới ngay trên giao diện).

---

## Các API Endpoints chính

| Method | Endpoint | Mô tả |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register`, `/api/auth/login` | Đăng ký tài khoản mới & đăng nhập nhận JWT token |
| `GET` | `/api/auth/me` | Lấy thông tin người dùng hiện tại từ JWT |
| `GET` | `/api/analytics/summary` | Tổng thu, tổng chi, số dư, tỷ lệ tiết kiệm, MoM %, phát hiện bất thường |
| `GET` | `/api/analytics/monthly` | Chuỗi thời gian Thu – Chi – Tiết kiệm theo tháng |
| `GET` | `/api/analytics/categories` | Cơ cấu chi tiêu và % sử dụng ngân sách theo danh mục |
| `GET` / `POST` / `DELETE` | `/api/transactions` | Quản lý giao dịch (tự động gắn nhãn bằng ML nếu bỏ trống `category`) |
| `POST` | `/api/ml/predict` | Dự đoán danh mục & Top-3 xác suất theo thời gian thực |
| `GET` / `POST` | `/api/ml/metrics`, `/api/ml/retrain` | Xem độ chính xác 5-Fold CV & huấn luyện lại mô hình từ DB |
| `POST` / `GET` | `/api/transactions/import-csv`, `export-csv` | Nhập/Xuất dữ liệu giao dịch CSV |
