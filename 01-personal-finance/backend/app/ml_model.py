from typing import Dict, List, Tuple, Any
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import Pipeline

# Base labeled corpus (Vietnamese accented, unaccented, and English)
BASE_EXPENSE_DATA: List[Tuple[str, str]] = [
    # Ăn uống
    ("Phở bò tái nạm", "Ăn uống"),
    ("pho bo tai nam", "Ăn uống"),
    ("Cơm tấm sườn bì chả", "Ăn uống"),
    ("com tam suon bi cha", "Ăn uống"),
    ("Bún bò Huế sáng", "Ăn uống"),
    ("Trà sữa Phúc Long", "Ăn uống"),
    ("tra sua gong cha koi the", "Ăn uống"),
    ("Cà phê sữa đá Highlands", "Ăn uống"),
    ("ca phe trung nguyen", "Ăn uống"),
    ("Bánh mì thịt nướng", "Ăn uống"),
    ("banh mi op la", "Ăn uống"),
    ("GrabFood đặt đồ ăn trưa", "Ăn uống"),
    ("ShopeeFood gà rán KFC", "Ăn uống"),
    ("Đi siêu thị Coopmart mua đồ ăn", "Ăn uống"),
    ("WinMart mua rau thịt nấu ăn", "Ăn uống"),
    ("Bách Hóa Xanh mua thực phẩm", "Ăn uống"),
    ("Lẩu Haidilao cùng bạn", "Ăn uống"),
    ("Ăn nướng BBQ buffet", "Ăn uống"),
    ("Cơm bình dân canteen", "Ăn uống"),
    ("Bún đậu mắm tôm", "Ăn uống"),
    ("Cơm gà xối mỡ", "Ăn uống"),
    ("Pizza Hut giao hàng", "Ăn uống"),
    ("Lunch coffee restaurant dinner", "Ăn uống"),
    ("Grocery supermarket milk bread", "Ăn uống"),

    # Di chuyển
    ("Đổ xăng xe máy A95", "Di chuyển"),
    ("do xang day binh", "Di chuyển"),
    ("GrabBike đi học", "Di chuyển"),
    ("GrabCar đi sân bay", "Di chuyển"),
    ("BeBike đặt xe đi làm", "Di chuyển"),
    ("Xanh SM taxi điện", "Di chuyển"),
    ("Vé xe buýt tháng sinh viên", "Di chuyển"),
    ("ve xe bus", "Di chuyển"),
    ("Gửi xe ở trường đại học", "Di chuyển"),
    ("gui xe thang", "Di chuyển"),
    ("Thay nhớt sửa xe máy", "Di chuyển"),
    ("sua xe va lop", "Di chuyển"),
    ("Vé tàu hỏa về quê", "Di chuyển"),
    ("Vé máy bay Vietjet", "Di chuyển"),
    ("Uber taxi fuel parking bus ticket", "Di chuyển"),

    # Nhà ở & Tiện ích
    ("Đóng tiền phòng trọ hàng tháng", "Nhà ở & Tiện ích"),
    ("tien thue tro thang", "Nhà ở & Tiện ích"),
    ("Tiền điện nước phòng trọ", "Nhà ở & Tiện ích"),
    ("hoa don tien dien EVN", "Nhà ở & Tiện ích"),
    ("Hóa đơn tiền nước sinh hoạt", "Nhà ở & Tiện ích"),
    ("Đóng tiền mạng wifi FPT", "Nhà ở & Tiện ích"),
    ("Cước internet Viettel", "Nhà ở & Tiện ích"),
    ("Nạp thẻ điện thoại 4G", "Nhà ở & Tiện ích"),
    ("Mua bột giặt nước rửa chén", "Nhà ở & Tiện ích"),
    ("Phí quản lý chung cư rác", "Nhà ở & Tiện ích"),
    ("Rent electricity water internet bill", "Nhà ở & Tiện ích"),

    # Học tập
    ("Mua sách Python for Data Analysis", "Học tập"),
    ("mua sach giao trinh", "Học tập"),
    ("Đăng ký khóa học Udemy SQL", "Học tập"),
    ("Khoa hoc Coursera Machine Learning", "Học tập"),
    ("Tài khoản DataCamp Pro", "Học tập"),
    ("Đóng học phí học kỳ", "Học tập"),
    ("In ấn photo tài liệu đồ án", "Học tập"),
    ("in tai lieu on thi", "Học tập"),
    ("Mua vở bút văn phòng phẩm", "Học tập"),
    ("Lệ phí thi IELTS TOEIC", "Học tập"),
    ("Course tuition textbook notebook study", "Học tập"),

    # Mua sắm
    ("Mua áo thun quần jean Uniqlo", "Mua sắm"),
    ("mua ao so mi quan tay", "Mua sắm"),
    ("Săn sale Shopee mua giày sneaker", "Mua sắm"),
    ("Đặt hàng Lazada Tiki phụ kiện", "Mua sắm"),
    ("Mua chuột không dây Logitech", "Mua sắm"),
    ("Mua bàn phím cơ tai nghe", "Mua sắm"),
    ("Mua balo laptop mới", "Mua sắm"),
    ("Mua mỹ phẩm sữa rửa mặt kem chống nắng", "Mua sắm"),
    ("Đồ gia dụng quạt mini đèn bàn", "Mua sắm"),
    ("Shopping clothes shoes electronics accessories", "Mua sắm"),

    # Giải trí
    ("Xem phim rạp CGV Lotte Cinema", "Giải trí"),
    ("ve xem phim cuoi tuan", "Giải trí"),
    ("Đăng ký Spotify Premium", "Giải trí"),
    ("Gói Netflix YouTube Premium", "Giải trí"),
    ("Đi chơi bowling karaoke với bạn", "Giải trí"),
    ("Mua game trên Steam", "Giải trí"),
    ("Vé concert ca nhạc", "Giải trí"),
    ("Du lịch Đà Lạt Vũng Tàu cuối tuần", "Giải trí"),
    ("Chơi boardgame bi-a nét", "Giải trí"),
    ("Movie cinema concert game travel", "Giải trí"),

    # Sức khỏe
    ("Mua thuốc cảm cúm Pharmacity", "Sức khỏe"),
    ("nha thuoc Long Chau vitamin", "Sức khỏe"),
    ("Khám bệnh tại bệnh viện phòng khám", "Sức khỏe"),
    ("Khám răng nha khoa lấy cao răng", "Sức khỏe"),
    ("Đóng tiền tập gym thể hình", "Sức khỏe"),
    ("tap gym yoga boi loi", "Sức khỏe"),
    ("Mua bảo hiểm y tế sinh viên", "Sức khỏe"),
    ("Xét nghiệm sức khỏe tổng quát", "Sức khỏe"),
    ("Cắt kính cận đo mắt", "Sức khỏe"),
    ("Pharmacy hospital dentist gym medicine", "Sức khỏe"),
]

BASE_INCOME_DATA: List[Tuple[str, str]] = [
    ("Lương thực tập sinh Data Analyst", "Lương & Thực tập"),
    ("Lương part-time quán cafe", "Lương & Thực tập"),
    ("Lương nhân viên tháng", "Lương & Thực tập"),
    ("Thưởng hiệu suất công việc", "Lương & Thực tập"),
    ("Internship salary monthly wage", "Lương & Thực tập"),
    ("Trợ cấp gia đình hàng tháng", "Trợ cấp & Học bổng"),
    ("Ba mẹ gửi tiền sinh hoạt", "Trợ cấp & Học bổng"),
    ("Học bổng khuyến khích học tập", "Trợ cấp & Học bổng"),
    ("Học bổng doanh nghiệp tài trợ", "Trợ cấp & Học bổng"),
    ("Family allowance scholarship", "Trợ cấp & Học bổng"),
    ("Lương dạy gia sư Toán Tiếng Anh", "Thu nhập phụ"),
    ("Dự án freelance làm web dashboard", "Thu nhập phụ"),
    ("Bán đồ cũ thanh lý sách", "Thu nhập phụ"),
    ("Tiền lãi tiết kiệm ngân hàng", "Thu nhập phụ"),
    ("Freelance tutoring side hustle", "Thu nhập phụ"),
]


class ExpenseCategorizer:
    """TF-IDF (char n-grams) + Logistic Regression text classifier for transactions."""

    def __init__(self) -> None:
        self.expense_pipeline = self._build_pipeline()
        self.income_pipeline = self._build_pipeline()
        self.metrics: Dict[str, Any] = {}
        self.train()

    @staticmethod
    def _build_pipeline() -> Pipeline:
        return Pipeline(
            [
                (
                    "tfidf",
                    TfidfVectorizer(
                        lowercase=True,
                        analyzer="char_wb",
                        ngram_range=(2, 5),
                        sublinear_tf=True,
                    ),
                ),
                (
                    "clf",
                    LogisticRegression(
                        max_iter=1000,
                        class_weight="balanced",
                    ),
                ),
            ]
        )

    def train(self, extra_transactions: List[Dict[str, Any]] | None = None) -> Dict[str, Any]:
        exp_texts = [t for t, _ in BASE_EXPENSE_DATA]
        exp_labels = [c for _, c in BASE_EXPENSE_DATA]
        inc_texts = [t for t, _ in BASE_INCOME_DATA]
        inc_labels = [c for _, c in BASE_INCOME_DATA]

        extra_used = 0
        if extra_transactions:
            for tx in extra_transactions:
                desc = (tx.get("description") or "").strip()
                cat = (tx.get("category") or "").strip()
                tx_type = tx.get("type", "expense")
                if not desc or not cat:
                    continue
                if tx_type == "expense":
                    exp_texts.append(desc)
                    exp_labels.append(cat)
                    extra_used += 1
                elif tx_type == "income":
                    inc_texts.append(desc)
                    inc_labels.append(cat)
                    extra_used += 1

        self.expense_pipeline.fit(exp_texts, exp_labels)
        self.income_pipeline.fit(inc_texts, inc_labels)

        # Evaluate expense classifier with stratified 5-fold cross-validation
        cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
        cv_scores = cross_val_score(
            self._build_pipeline(), exp_texts, exp_labels, cv=cv, scoring="accuracy"
        )
        self.metrics = {
            "model_name": "TF-IDF (char_wb 2-5) + Logistic Regression",
            "cv_accuracy": round(float(np.mean(cv_scores)) * 100, 1),
            "cv_std": round(float(np.std(cv_scores)) * 100, 1),
            "expense_samples": len(exp_texts),
            "income_samples": len(inc_texts),
            "user_feedback_samples": extra_used,
            "expense_categories": sorted(list(set(exp_labels))),
            "income_categories": sorted(list(set(inc_labels))),
        }
        return self.metrics

    def predict(self, description: str, tx_type: str = "expense") -> Dict[str, Any]:
        pipeline = self.income_pipeline if tx_type == "income" else self.expense_pipeline
        probs = pipeline.predict_proba([description])[0]
        classes = pipeline.classes_
        sorted_idx = np.argsort(probs)[::-1]

        top_predictions = [
            {
                "category": str(classes[i]),
                "probability": round(float(probs[i]), 4),
            }
            for i in sorted_idx[:3]
        ]

        return {
            "category": top_predictions[0]["category"],
            "confidence": top_predictions[0]["probability"],
            "top_predictions": top_predictions,
        }
