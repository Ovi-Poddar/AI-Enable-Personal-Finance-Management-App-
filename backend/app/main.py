import os
from pathlib import Path
from dotenv import load_dotenv

# Load .env from backend directory first so API keys are available
load_dotenv(Path(__file__).resolve().parent.parent / ".env")

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import and_, text
from datetime import datetime, timedelta
from typing import List, Optional
from app.database import get_db, Base, engine, DATABASE_URL
from app import models, schemas
from app.ai_service import AIService

# Create tables
Base.metadata.create_all(bind=engine)

# Ensure transaction_type is stored as enum name (INCOME/EXPENSE) for default SQLAlchemy Enum
try:
    with engine.begin() as conn:
        conn.execute(text(
            "UPDATE transactions SET transaction_type = UPPER(transaction_type) WHERE transaction_type IN ('income', 'expense')"
        ))
except Exception:
    pass

app = FastAPI(title="Personal Finance API", version="1.0.0")

# CORS: allow frontend origin (comma-separated in prod, e.g. https://your-app.vercel.app)
_cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://localhost:5173").strip().split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in _cors_origins if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize AI service (lazy initialization)
ai_service = None

def get_ai_service():
    global ai_service
    if ai_service is None:
        try:
            ai_service = AIService()
        except ValueError as e:
            raise HTTPException(status_code=503, detail=str(e))
    return ai_service

@app.get("/")
def read_root():
    return {"message": "Personal Finance API"}

# Transaction endpoints
@app.post("/api/transactions", response_model=schemas.TransactionResponse)
def create_transaction(transaction: schemas.TransactionCreate, db: Session = Depends(get_db)):
    db_transaction = models.Transaction(**transaction.dict())
    db.add(db_transaction)
    db.commit()
    db.refresh(db_transaction)
    return db_transaction

@app.get("/api/transactions", response_model=List[schemas.TransactionResponse])
def get_transactions(
    skip: int = 0,
    limit: int = 100,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    transaction_type: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    from sqlalchemy import or_
    query = db.query(models.Transaction)
    if start_date:
        query = query.filter(models.Transaction.date >= datetime.fromisoformat(start_date))
    if end_date:
        query = query.filter(models.Transaction.date <= datetime.fromisoformat(end_date))
    if transaction_type:
        query = query.filter(models.Transaction.transaction_type == transaction_type)
    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                models.Transaction.description.ilike(term),
                models.Transaction.category.ilike(term)
            )
        )
    return query.order_by(models.Transaction.date.desc()).offset(skip).limit(limit).all()

@app.get("/api/transactions/{transaction_id}", response_model=schemas.TransactionResponse)
def get_transaction(transaction_id: int, db: Session = Depends(get_db)):
    transaction = db.query(models.Transaction).filter(models.Transaction.id == transaction_id).first()
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return transaction

@app.put("/api/transactions/{transaction_id}", response_model=schemas.TransactionResponse)
def update_transaction(transaction_id: int, data: schemas.TransactionUpdate, db: Session = Depends(get_db)):
    transaction = db.query(models.Transaction).filter(models.Transaction.id == transaction_id).first()
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(transaction, field, value)
    db.commit()
    db.refresh(transaction)
    return transaction

@app.delete("/api/transactions/{transaction_id}")
def delete_transaction(transaction_id: int, db: Session = Depends(get_db)):
    transaction = db.query(models.Transaction).filter(models.Transaction.id == transaction_id).first()
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    db.delete(transaction)
    db.commit()
    return {"message": "Transaction deleted"}

# Category endpoints
@app.post("/api/categories", response_model=schemas.CategoryResponse)
def create_category(category: schemas.CategoryCreate, db: Session = Depends(get_db)):
    db_category = models.Category(**category.dict())
    try:
        db.add(db_category)
        db.commit()
        db.refresh(db_category)
        return db_category
    except Exception:
        db.rollback()
        raise HTTPException(status_code=400, detail="Category already exists")

@app.get("/api/categories", response_model=List[schemas.CategoryResponse])
def get_categories(transaction_type: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(models.Category)
    if transaction_type:
        query = query.filter(models.Category.transaction_type == transaction_type)
    return query.all()

# Budget endpoints
@app.post("/api/budgets", response_model=schemas.BudgetResponse)
def create_budget(budget: schemas.BudgetCreate, db: Session = Depends(get_db)):
    db_budget = models.Budget(**budget.dict())
    db.add(db_budget)
    db.commit()
    db.refresh(db_budget)
    return db_budget

@app.get("/api/budgets", response_model=List[schemas.BudgetResponse])
def get_budgets(db: Session = Depends(get_db)):
    return db.query(models.Budget).all()

@app.put("/api/budgets/{budget_id}", response_model=schemas.BudgetResponse)
def update_budget(budget_id: int, budget: schemas.BudgetCreate, db: Session = Depends(get_db)):
    db_budget = db.query(models.Budget).filter(models.Budget.id == budget_id).first()
    if not db_budget:
        raise HTTPException(status_code=404, detail="Budget not found")
    for key, value in budget.dict().items():
        setattr(db_budget, key, value)
    db_budget.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(db_budget)
    return db_budget

@app.delete("/api/budgets/{budget_id}")
def delete_budget(budget_id: int, db: Session = Depends(get_db)):
    budget = db.query(models.Budget).filter(models.Budget.id == budget_id).first()
    if not budget:
        raise HTTPException(status_code=404, detail="Budget not found")
    db.delete(budget)
    db.commit()
    return {"message": "Budget deleted"}

# Summary endpoint
@app.get("/api/summary")
def get_summary(
    period: str = "month",
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    debug: bool = False,
    db: Session = Depends(get_db)
):
    # Calculate date range (end_ts = end of period so "This Month" includes full month)
    end = datetime.now()
    if end_date:
        end = datetime.fromisoformat(end_date.replace("Z", "+00:00")) if "T" in end_date else datetime.fromisoformat(end_date)
    end_ts = end.replace(hour=23, minute=59, second=59, microsecond=999999)

    if period == "month":
        start = end.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        # Include whole month: end of last day of month
        next_month = (start.replace(day=28) + timedelta(days=4)).replace(day=1)
        end_ts = (next_month - timedelta(days=1)).replace(hour=23, minute=59, second=59, microsecond=999999)
    elif period == "week":
        start = end - timedelta(days=7)
    elif period == "year":
        start = end.replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0)
        end_ts = end.replace(month=12, day=31, hour=23, minute=59, second=59, microsecond=999999)
    else:
        start = end - timedelta(days=30)

    if start_date:
        start = datetime.fromisoformat(start_date.replace("Z", "+00:00")) if "T" in start_date else datetime.fromisoformat(start_date)
        start = start.replace(hour=0, minute=0, second=0, microsecond=0)

    start_d, end_d = start.date(), end_ts.date()

    # Single filter: datetime range so first/last day of period are included (no date()/string quirks)
    transactions = db.query(models.Transaction).filter(
        and_(
            models.Transaction.date >= start,
            models.Transaction.date <= end_ts
        )
    ).all()

    # Classify type: normalize to string and compare (handles enum, "INCOME", "income", 0/1, etc.)
    def _type_str(t):
        x = getattr(t, "transaction_type", None)
        if x is None:
            return ""
        if isinstance(x, int):
            return "INCOME" if x == 0 else "EXPENSE"  # SQLite may store enum as 0/1
        if hasattr(x, "value"):
            s = str(x.value).strip().upper()
            if s in ("INCOME", "EXPENSE"):
                return s
            if s in ("0", "1"):
                return "INCOME" if s == "0" else "EXPENSE"
        if hasattr(x, "name"):
            s = str(x.name).strip().upper()
            if s in ("INCOME", "EXPENSE"):
                return s
        s = str(x).strip().upper()
        if s in ("INCOME", "EXPENSE"):
            return s
        if s in ("0", "1"):
            return "INCOME" if s == "0" else "EXPENSE"
        if "income" in s.lower():
            return "INCOME"
        if "expense" in s.lower():
            return "EXPENSE"
        return ""

    total_income = sum(t.amount for t in transactions if _type_str(t) == "INCOME")
    total_expenses = sum(t.amount for t in transactions if _type_str(t) == "EXPENSE")
    net_balance = total_income - total_expenses

    # Top categories (expenses only)
    category_totals = {}
    for t in transactions:
        if _type_str(t) == "EXPENSE":
            category_totals[t.category] = category_totals.get(t.category, 0) + t.amount
    
    top_categories = [
        {"category": cat, "amount": amount}
        for cat, amount in sorted(category_totals.items(), key=lambda x: x[1], reverse=True)[:5]
    ]

    out = {
        "total_income": total_income,
        "total_expenses": total_expenses,
        "net_balance": net_balance,
        "transactions_count": len(transactions),
        "top_categories": top_categories,
        "period": period
    }
    if debug:
        out["_debug"] = {
            "start_d": str(start_d),
            "end_d": str(end_d),
            "transactions": [
                {
                    "id": t.id,
                    "description": t.description,
                    "amount": t.amount,
                    "date": str(t.date),
                    "transaction_type_raw": str(getattr(t, "transaction_type", None)),
                    "type_str": _type_str(t),
                    "counted_as_income": _type_str(t) == "INCOME",
                    "counted_as_expense": _type_str(t) == "EXPENSE",
                }
                for t in transactions
            ],
        }
    return out

# AI endpoints
@app.get("/api/ai/summary")
def get_ai_summary(
    period: str = "month",
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db)
):
    try:
        # Get summary data
        summary_data = get_summary(period, start_date, end_date, db=db)
        
        # Get transactions
        end = datetime.now()
        if end_date:
            end = datetime.fromisoformat(end_date)
        
        if period == "month":
            start = end.replace(day=1)
        elif period == "week":
            start = end - timedelta(days=7)
        elif period == "year":
            start = end.replace(month=1, day=1)
        else:
            start = end - timedelta(days=30)
        
        if start_date:
            start = datetime.fromisoformat(start_date)
        
        transactions = db.query(models.Transaction).filter(
            and_(
                models.Transaction.date >= start,
                models.Transaction.date <= end
            )
        ).all()
        
        budgets = db.query(models.Budget).all()
        
        # Generate AI summary (summary_data is a dict from get_summary; convert to schema)
        service = get_ai_service()
        summary_obj = schemas.FinancialSummary.model_validate(summary_data)
        summary_text = service.generate_summary(
            [schemas.TransactionResponse.model_validate(t) for t in transactions],
            [schemas.BudgetResponse.model_validate(b) for b in budgets],
            summary_obj
        )
        # If the service returned an error string, return 503 so frontend can show the real message
        if summary_text.startswith("Error generating"):
            raise HTTPException(status_code=503, detail=summary_text)
        return {"summary": summary_text}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"AI summary failed: {str(e)}")

@app.get("/api/ai/suggestions")
def get_ai_suggestions(
    period: str = "month",
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db)
):
    try:
        # Get summary data
        summary_data = get_summary(period, start_date, end_date, db=db)
        
        # Get transactions
        end = datetime.now()
        if end_date:
            end = datetime.fromisoformat(end_date)
        
        if period == "month":
            start = end.replace(day=1)
        elif period == "week":
            start = end - timedelta(days=7)
        elif period == "year":
            start = end.replace(month=1, day=1)
        else:
            start = end - timedelta(days=30)
        
        if start_date:
            start = datetime.fromisoformat(start_date)
        
        transactions = db.query(models.Transaction).filter(
            and_(
                models.Transaction.date >= start,
                models.Transaction.date <= end
            )
        ).all()
        
        budgets = db.query(models.Budget).all()
        
        # Generate AI suggestions (summary_data is a dict from get_summary; convert to schema)
        service = get_ai_service()
        summary_obj = schemas.FinancialSummary.model_validate(summary_data)
        suggestions_text = service.generate_suggestions(
            [schemas.TransactionResponse.model_validate(t) for t in transactions],
            [schemas.BudgetResponse.model_validate(b) for b in budgets],
            summary_obj
        )
        if suggestions_text.startswith("Error generating"):
            raise HTTPException(status_code=503, detail=suggestions_text)
        return {"suggestions": suggestions_text}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"AI suggestions failed: {str(e)}")

