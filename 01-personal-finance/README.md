# Dự án 01: Sổ Quỹ — Quản lý Tài chính Cá nhân & Cặp đôi

Ứng dụng web quản lý tài chính **Sổ Quỹ** tách biệt rõ ràng giữa **Quỹ Cá Nhân** và **Quỹ Cặp Đôi**, phân quyền **User / Admin**, theo dõi dòng tiền & hạn mức từng hạng mục (mặc định `0 ₫`), và tích hợp mô hình **Machine Learning (NLP)** tự động phân loại giao dịch do **Admin** quản trị.

---

## Tính năng nổi bật

- **Quỹ Cá Nhân & Quỹ Cặp Đôi:**
  - Chuyển đổi trực tiếp giữa **Quỹ Cá Nhân** và **Quỹ Cặp Đôi** trên thanh điều hướng.
  - Quỹ Cặp Đôi hỗ trợ ghi nhận người thực hiện (`Mình`, `Người ấy`, `Quỹ chung`) và tổng hợp mức đóng góp/chi tiêu riêng.
- **Hạn mức linh hoạt từ `0 ₫`:**
  - Tất cả hạng mục mặc định khởi tạo ở mức `0 ₫` (*Chưa đặt*) để người dùng chủ động cập nhật hạn mức chi tiêu thực tế cho từng quỹ.
- **Phân quyền User & Admin (RBAC + JWT):**
  - Xác thực tài khoản bằng `JWT (HS256)`, mật khẩu mã hóa `PBKDF2-SHA256`, tách biệt dữ liệu theo từng người dùng.
  - **User:** Chỉ thao tác trên không gian quản lý tài chính cá nhân & cặp đôi gọn gàng, không hiển thị các chỉ số kỹ thuật phức tạp.
  - **Admin:** Có khu vực **Quản trị (Admin)** riêng để theo dõi tổng quan hệ thống, quản lý/phân quyền tài khoản (`User` / `Admin`) và **quản lý, huấn luyện lại (Retrain) mô hình phân loại giao dịch**.
- **Data Analytics & ML Pipeline:**
  - Mô hình `TF-IDF (char_wb n-gram 2–5)` + `Logistic Regression` tự động gợi ý hạng mục giao dịch; đánh giá qua *5-Fold Stratified Cross-Validation*.
  - Phát hiện khoản chi cao bất thường theo ngưỡng thống kê **Z-Score (`> 2σ`)** và hỗ trợ Import/Export CSV.

---

## Tài khoản dùng thử

| Vai trò | Email | Mật khẩu | Ghi chú |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@soquy.vn` | `admin123` | Quản lý mô hình ML & danh sách người dùng |
| **User (Mẫu)** | `demo@soquy.vn` | `123456` | Có sẵn dữ liệu mẫu Quỹ Cá Nhân & Quỹ Cặp Đôi |

*(Hoặc tự đăng ký tài khoản User mới — bắt đầu sạch ở mức `0 ₫`)*

---

## Hướng dẫn cài đặt & chạy cục bộ

### 1. Chạy Backend (FastAPI + scikit-learn + SQLite)

```bash
cd 01-personal-finance/backend
python -m venv .venv

# Windows PowerShell:
.\.venv\Scripts\Activate.ps1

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
