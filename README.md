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

## Dự án 01: Personal Finance & Expense Tracker

Ứng dụng web quản lý tài chính cá nhân thông minh tích hợp mô hình Machine Learning tự động phân loại giao dịch từ mô tả tiếng Việt/Anh (ví dụ: `"Phở bò tái nạm"` → **Ăn uống**, `"GrabBike đi học"` → **Di chuyển**, `"Đóng tiền trọ tháng 12"` → **Nhà ở & Tiện ích**).

### Tính năng nổi bật
- **Auto-Categorization (ML / NLP):** Sử dụng `TF-IDF Vectorizer` (character + word n-grams) kết hợp `Logistic Regression` để dự đoán danh mục chi tiêu kèm **độ tin cậy (Confidence Score)** ngay khi người dùng nhập mô tả.
- **Interactive Analytics Dashboard:**
  - KPI Cards: Tổng thu nhập, Tổng chi tiêu, Số dư ròng, Tỷ lệ tiết kiệm (Savings Rate), và Chi tiêu trung bình/ngày.
  - Biểu đồ xu hướng Thu – Chi theo tháng (Monthly Cashflow).
  - Biểu đồ cơ cấu chi tiêu theo danh mục (Category Breakdown Donut Chart).
  - Biểu đồ ngân sách vs thực chi (Budget Utilization & Overspending Alerts).
- **Quản lý Giao dịch & ETL CSV:** Thêm/xóa giao dịch, lọc theo loại/danh mục/tìm kiếm, **Import CSV** (tự động phân loại hàng loạt bằng ML) và **Export CSV** báo cáo.
- **Tự học từ người dùng (Online Retrain):** Khi người dùng sửa danh mục hoặc thêm giao dịch mới, có thể nhấn nút retrain để cập nhật mô hình ML.

### Tech Stack
- **Backend & ML:** Python, FastAPI, SQLite, scikit-learn, Pandas
- **Frontend:** React (Vite), Tailwind CSS, Recharts, Lucide Icons

Xem hướng dẫn cài đặt và chạy chi tiết tại [`01-personal-finance/README.md`](./01-personal-finance/README.md).
