from typing import List, Optional
from pydantic import BaseModel, Field


class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., min_length=5, max_length=120)
    password: str = Field(..., min_length=6, max_length=100)
    seed_demo_data: bool = False


class UserLogin(BaseModel):
    email: str = Field(..., min_length=5, max_length=120)
    password: str = Field(..., min_length=1, max_length=100)


class UserOut(BaseModel):
    id: int
    full_name: str
    email: str
    role: str = "user"
    coins: int = 0
    points: int = 0
    streak_days: int = 0
    last_checkin_date: Optional[str] = None
    created_at: Optional[str] = None


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class RoleUpdate(BaseModel):
    role: str = Field(..., pattern="^(user|admin)$")


class TransactionCreate(BaseModel):
    date: str = Field(..., description="YYYY-MM-DD")
    description: str = Field(..., min_length=1, max_length=200)
    amount: float = Field(..., gt=0)
    type: str = Field("expense", pattern="^(income|expense)$")
    fund_type: str = Field("personal", pattern="^(personal|couple)$")
    contributor: str = Field("Mình", max_length=50)
    category: Optional[str] = None
    payment_method: str = Field("Chuyển khoản", max_length=50)


class TransactionOut(BaseModel):
    id: int
    date: str
    description: str
    amount: float
    type: str
    fund_type: str = "personal"
    contributor: str = "Mình"
    category: str
    payment_method: str
    ml_confidence: Optional[float] = None
    is_anomaly: bool = False


class PredictRequest(BaseModel):
    description: str = Field(..., min_length=1)
    type: str = Field("expense", pattern="^(income|expense)$")


class CategoryScore(BaseModel):
    category: str
    probability: float


class PredictResponse(BaseModel):
    category: str
    confidence: float
    top_predictions: List[CategoryScore]


class BudgetUpdate(BaseModel):
    category: str
    fund_type: str = Field("personal", pattern="^(personal|couple)$")
    monthly_limit: float = Field(..., ge=0)


class ContactCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., min_length=5, max_length=120)
    subject: str = Field(..., min_length=2, max_length=150)
    message: str = Field(..., min_length=5, max_length=1500)


class CoupleInviteCreate(BaseModel):
    partner_email: Optional[str] = None


class CoupleJoinRequest(BaseModel):
    invite_code: str = Field(..., min_length=4, max_length=20)
