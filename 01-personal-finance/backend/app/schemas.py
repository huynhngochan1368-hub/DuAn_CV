from typing import List, Optional
from pydantic import BaseModel, Field


class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., min_length=5, max_length=120)
    password: str = Field(..., min_length=6, max_length=100)
    seed_demo_data: bool = True


class UserLogin(BaseModel):
    email: str = Field(..., min_length=5, max_length=120)
    password: str = Field(..., min_length=1, max_length=100)


class UserOut(BaseModel):
    id: int
    full_name: str
    email: str
    created_at: Optional[str] = None


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class TransactionCreate(BaseModel):
    date: str = Field(..., description="YYYY-MM-DD")
    description: str = Field(..., min_length=1, max_length=200)
    amount: float = Field(..., gt=0)
    type: str = Field("expense", pattern="^(income|expense)$")
    category: Optional[str] = None
    payment_method: str = Field("Chuyển khoản", max_length=50)


class TransactionOut(BaseModel):
    id: int
    date: str
    description: str
    amount: float
    type: str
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
    monthly_limit: float = Field(..., ge=0)
