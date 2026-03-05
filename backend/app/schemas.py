from pydantic import BaseModel, field_validator
from datetime import datetime, timezone
from typing import Optional
from app.models import TransactionType

def _round_amount(v: float) -> float:
    return round(float(v), 2)

class TransactionBase(BaseModel):
    amount: float
    description: str
    category: str
    transaction_type: TransactionType
    date: datetime

    @field_validator("amount")
    @classmethod
    def amount_positive(cls, v: float) -> float:
        if v <= 0:
            raise ValueError("Amount must be greater than 0")
        return _round_amount(v)

    @field_validator("description")
    @classmethod
    def description_length(cls, v: str) -> str:
        v = (v or "").strip()
        if len(v) == 0:
            raise ValueError("Description is required")
        if len(v) > 500:
            raise ValueError("Description must be 500 characters or less")
        return v

    @field_validator("category")
    @classmethod
    def category_length(cls, v: str) -> str:
        v = (v or "").strip()
        if len(v) == 0:
            raise ValueError("Category is required")
        if len(v) > 100:
            raise ValueError("Category must be 100 characters or less")
        return v

    @field_validator("date")
    @classmethod
    def date_not_future(cls, v: datetime) -> datetime:
        today = datetime.now(timezone.utc).date()
        v_date = v.date() if v.tzinfo else v.replace(tzinfo=timezone.utc).date()
        if v_date > today:
            raise ValueError("Date cannot be in the future")
        return v

class TransactionCreate(TransactionBase):
    pass

class TransactionUpdate(BaseModel):
    amount: Optional[float] = None
    description: Optional[str] = None
    category: Optional[str] = None
    transaction_type: Optional[TransactionType] = None
    date: Optional[datetime] = None

    @field_validator("amount")
    @classmethod
    def amount_positive(cls, v: Optional[float]) -> Optional[float]:
        if v is None:
            return v
        if v <= 0:
            raise ValueError("Amount must be greater than 0")
        return _round_amount(v)

    @field_validator("description")
    @classmethod
    def description_length(cls, v: Optional[str]) -> Optional[str]:
        if v is None or not v.strip():
            return v
        v = v.strip()
        if len(v) > 500:
            raise ValueError("Description must be 500 characters or less")
        return v

    @field_validator("category")
    @classmethod
    def category_length(cls, v: Optional[str]) -> Optional[str]:
        if v is None or not v.strip():
            return v
        v = v.strip()
        if len(v) > 100:
            raise ValueError("Category must be 100 characters or less")
        return v

    @field_validator("date")
    @classmethod
    def date_not_future(cls, v: Optional[datetime]) -> Optional[datetime]:
        if v is None:
            return v
        today = datetime.now(timezone.utc).date()
        v_date = v.date() if v.tzinfo else v.replace(tzinfo=timezone.utc).date()
        if v_date > today:
            raise ValueError("Date cannot be in the future")
        return v

class TransactionResponse(TransactionBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class CategoryBase(BaseModel):
    name: str
    transaction_type: TransactionType

class CategoryCreate(CategoryBase):
    pass

class CategoryResponse(CategoryBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class BudgetBase(BaseModel):
    category: str
    amount: float
    period: str

class BudgetCreate(BudgetBase):
    pass

class BudgetResponse(BudgetBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class FinancialSummary(BaseModel):
    total_income: float
    total_expenses: float
    net_balance: float
    transactions_count: int
    top_categories: list[dict]
    period: str

class AISuggestionRequest(BaseModel):
    transactions: list[TransactionResponse]
    budgets: list[BudgetResponse]
    summary: FinancialSummary


