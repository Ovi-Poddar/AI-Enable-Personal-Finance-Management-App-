# Architecture Overview

## System Architecture

```
┌─────────────────┐
│   React Frontend │
│   (Port 3000)    │
└────────┬─────────┘
         │ HTTP/REST
         │
┌────────▼─────────┐
│  FastAPI Backend  │
│   (Port 8000)     │
└────────┬─────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐ ┌──▼──────┐
│SQLite │ │OpenAI API│
│Database│ │         │
└───────┘ └─────────┘
```

## Component Breakdown

### Frontend (React + TypeScript)
- **Dashboard**: Financial overview with charts
- **TransactionForm**: Add income/expense
- **TransactionList**: View and manage transactions
- **BudgetManager**: Create and manage budgets
- **AIPanel**: Display AI summaries and suggestions

### Backend (FastAPI)
- **main.py**: API routes and endpoints
- **models.py**: Database models (SQLAlchemy)
- **schemas.py**: Pydantic validation schemas
- **database.py**: Database connection and session management
- **ai_service.py**: OpenAI API integration for AI features

### Database (SQLite)
- **transactions**: Store all income/expense records
- **categories**: Store category definitions
- **budgets**: Store budget configurations

## Data Flow

1. **User adds transaction** → Frontend → POST /api/transactions → Database
2. **User views dashboard** → Frontend → GET /api/summary → Database → Frontend
3. **User requests AI summary** → Frontend → GET /api/ai/summary → OpenAI API → Frontend

## API Design

RESTful API with clear separation:
- `/api/transactions` - Transaction CRUD
- `/api/categories` - Category management
- `/api/budgets` - Budget management
- `/api/summary` - Financial summaries
- `/api/ai/*` - AI-powered features

## Security Considerations

- API keys stored in `.env` (not committed)
- CORS configured for local development
- Input validation via Pydantic schemas
- SQL injection protection via SQLAlchemy ORM


