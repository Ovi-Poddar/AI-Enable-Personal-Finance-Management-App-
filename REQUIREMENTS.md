# Personal Finance App - Basic Requirements

## Screenshots

| Dashboard | AI Summary | AI Suggestions |
|-----------|------------|-----------------|
| ![Dashboard](docs/images/Dashboard_Image.png) | ![AI Summary](docs/images/Summary_Image.png) | ![AI Suggestions](docs/images/Suggestions_Image.png) |

*(Images are in `docs/images/`: `Dashboard_Image.png`, `Summary_Image.png`, `Suggestions_Image.png`.)*

---

## Core Features (MVP)

### 1. Transaction Management
- ✅ Add income transactions
- ✅ Add expense transactions (including small daily expenses)
- ✅ View all transactions (list view)
- ✅ Delete transactions
- ✅ Filter by type (income/expense)
- ✅ Filter by date range
- ✅ Categorize transactions (Food, Transport, Shopping, Bills, etc.)

### 2. Financial Dashboard
- ✅ View total income
- ✅ View total expenses
- ✅ View net balance (income - expenses)
- ✅ View transaction count
- ✅ View top spending categories (chart)
- ✅ Filter by period (week/month/year)

### 3. Budget Management
- ✅ Create budgets by category
- ✅ Set budget amount and period (weekly/monthly/yearly)
- ✅ View all budgets
- ✅ Edit budgets
- ✅ Delete budgets

### 4. AI Features (Using Free Models)
- ✅ AI-generated financial summary
- ✅ AI-powered suggestions for improving finances
- ✅ Uses OpenAI API for AI summaries and suggestions

## Tech Stack (Decided)

### Backend
- **Framework**: FastAPI (Python)
- **Database**: SQLite (simple, file-based, no setup needed)
- **ORM**: SQLAlchemy
- **AI Service**: OpenAI API

### Frontend
- **Framework**: React with TypeScript
- **Build Tool**: Vite
- **Charts**: Recharts
- **HTTP Client**: Axios

### Data Storage
- **Local**: SQLite database file (stored locally)
- **No cloud sync** (for now - can add later)

## Data Models

### Transaction
- id (primary key)
- amount (float)
- description (string)
- category (string)
- transaction_type (income/expense)
- date (datetime)
- created_at (timestamp)

### Category
- id (primary key)
- name (string, unique)
- transaction_type (income/expense)
- created_at (timestamp)

### Budget
- id (primary key)
- category (string)
- amount (float)
- period (weekly/monthly/yearly)
- created_at (timestamp)
- updated_at (timestamp)

## API Endpoints

### Transactions
- `GET /api/transactions` - List transactions (with filters)
- `POST /api/transactions` - Create transaction
- `DELETE /api/transactions/{id}` - Delete transaction

### Categories
- `GET /api/categories` - List categories
- `POST /api/categories` - Create category

### Budgets
- `GET /api/budgets` - List budgets
- `POST /api/budgets` - Create budget
- `PUT /api/budgets/{id}` - Update budget
- `DELETE /api/budgets/{id}` - Delete budget

### Summary
- `GET /api/summary?period={week|month|year}` - Get financial summary

### AI
- `GET /api/ai/summary?period={week|month|year}` - Get AI summary
- `GET /api/ai/suggestions?period={week|month|year}` - Get AI suggestions

## Future Enhancements (Not in MVP)
- Recurring transactions
- Multiple accounts
- Currency support
- Receipt upload
- Export to CSV/PDF
- Goals tracking
- Mobile app
- Cloud sync


