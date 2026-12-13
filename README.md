# Data Analytics & Machine Learning Web Portfolio (`DuAn_CV`)

Bộ dự án thực tế kết hợp **Data Analytics / Machine Learning** và **Web Dashboard** dành cho vị trí **Data Analyst / Data Scientist Intern**.  
Các dự án được xây dựng theo lộ trình từ cơ bản đến nâng cao, tập trung vào xử lý dữ liệu thực tế, trực quan hóa (Data Visualization), xây dựng mô hình dự đoán và triển khai thành ứng dụng Web hoàn chỉnh.

---

## Lộ trình 4 Dự án (Roadmap)

| # | Dự án | Thư mục | Trọng tâm Data / ML | Trạng thái |
| :-: | :--- | :--- | :--- | :-: |
| **01** | **Personal Finance & Expense Tracker**<br>Web Dashboard Theo dõi Chi tiêu Cá nhân & Phân loại Tự động | [`01-personal-finance`](./01-personal-finance) | NLP Text Classification (`TF-IDF` + `LinearSVC` / `LogisticRegression`), SQL Aggregation, Anomaly & Budget Analytics, CSV ETL | ✅ Hoàn thành |
| **02** | **Student Retention & Academic Analytics**<br>Phân tích Dữ liệu & Dự đoán Rủi ro Bỏ học Sinh viên | `02-student-retention` | Binary Classification (`XGBoost` / `RandomForest`), Feature Importance (`SHAP`), Cohort Analysis | 🔜 Tiếp theo |
| **03** | **E-commerce Analytics & Recommendation**<br>Phân tích Hành vi Mua sắm & Gợi ý Sản phẩm | `03-ecommerce-recommendation` | RFM Customer Segmentation, Collaborative & Content-based Filtering, Funnel Analytics | 📅 Kế hoạch |
| **04** | **Retail Analytics & Demand Forecasting**<br>Quản lý Bán lẻ & Phân tích Dự báo Tồn kho | `04-retail-demand-forecasting` | Time-Series Forecasting (`Prophet` / `LightGBM`), Safety Stock & Reorder Point Optimization | 📅 Kế hoạch |

---

## Dự án 01: Sổ Quỹ — Personal & Couple Finance Tracker

Ứng dụng web **Sổ Quỹ** quản lý tài chính cá nhân & cặp đôi, phân quyền rõ ràng giữa **User** và **Admin**, tích hợp mô hình Machine Learning tự động phân loại giao dịch (do Admin quản trị).

### Tính năng nổi bật
- **Quỹ Cá Nhân & Quỹ Cặp Đôi:** Tách biệt dòng tiền, hạn mức và tổng hợp đóng góp giữa các thành viên trong Quỹ Cặp Đôi.
- **Hạn mức khởi tạo `0 ₫`:** Chủ động đặt hạn mức chính thức cho từng hạng mục chi tiêu.
- **Phân quyền User & Admin (JWT + RBAC):** User dùng giao diện gọn gàng để quản lý tài chính; Admin có trang Quản trị riêng để xem thống kê hệ thống, phân quyền tài khoản và theo dõi/Retrain mô hình NLP (`TF-IDF` + `Logistic Regression`).
- **Interactive Analytics & CSV ETL:** Biểu đồ dòng tiền theo tháng, cơ cấu chi tiêu, phát hiện khoản chi cao bất thường (Z-Score `> 2σ`), Import/Export CSV.

### Tech Stack
- **Backend & ML:** Python, FastAPI, SQLite, scikit-learn, Pandas
- **Frontend:** React (Vite), Tailwind CSS, Recharts, Lucide Icons

Xem hướng dẫn cài đặt và chạy chi tiết tại [`01-personal-finance/README.md`](./01-personal-finance/README.md).
