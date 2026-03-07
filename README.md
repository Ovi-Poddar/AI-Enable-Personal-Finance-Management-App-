# Personal Finance Management App

A modern full-stack personal finance tracking application with AI-powered insights and suggestions using LLM.

## Features

- 💰 **Transaction Management**: Track income and expenses with categories
- 📊 **Financial Dashboard**: Visual overview of your financial health
- 🎯 **Budget Management**: Set and track budgets by category
- 🤖 **AI-Powered Insights**: Get intelligent summaries and suggestions using OpenAI
- 📈 **Analytics**: View spending patterns and top categories
- 🎨 **Modern UI**: Beautiful, responsive interface

## Screenshots

| Dashboard | AI Summary | AI Suggestions |
|-----------|------------|-----------------|
| ![Dashboard](docs/images/Dashboard_Image.png) | ![AI Summary](docs/images/Summary_Image.png) | ![AI Suggestions](docs/images/Suggestions_Image.png) |

## Tech Stack

### Backend
- **FastAPI**: Modern Python web framework
- **SQLAlchemy**: ORM for database management
- **SQLite**: Database (can be upgraded to PostgreSQL)
- **OpenAI API**: For AI-powered summaries and suggestions

### Frontend
- **React**: UI library
- **TypeScript**: Type safety
- **Vite**: Build tool
- **Recharts**: Data visualization
- **Axios**: HTTP client

## 🚀 Quick Start

**New to the project?** See **[QUICK_START.md](QUICK_START.md)** for detailed step-by-step instructions!

### Quick Commands

**Windows Users:**
```bash
# Setup backend (first time only)
setup_backend.bat

# Setup frontend (first time only)  
setup_frontend.bat

# Run both servers (after setup)
run_app.bat
```

**Manual Setup:**
See [QUICK_START.md](QUICK_START.md) for detailed instructions.

---

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 16+
- OpenAI API key (https://platform.openai.com/api-keys)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
```

3. Activate the virtual environment:
   - Windows: `venv\Scripts\activate`
   - macOS/Linux: `source venv/bin/activate`

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Create a `.env` file in the `backend` directory:
```bash
cp .env.example .env
```

6. Edit `.env` and add your OpenAI API key (get one at https://platform.openai.com/api-keys):
```
OPENAI_API_KEY=your_openai_api_key_here
DATABASE_URL=sqlite:///./finance.db
```

7. Run the backend server:
```bash
python run.py
```

The API will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Usage

1. **Add Transactions**: Use the "Add Transaction" tab to record income and expenses
2. **View Dashboard**: Check your financial overview, totals, and spending patterns
3. **Manage Budgets**: Set budgets for different categories and periods
4. **AI Insights**: Get AI-powered summaries and suggestions in the "AI Insights" tab

## API Endpoints

### Transactions
- `GET /api/transactions` - List all transactions
- `POST /api/transactions` - Create a transaction
- `GET /api/transactions/{id}` - Get a transaction
- `DELETE /api/transactions/{id}` - Delete a transaction

### Categories
- `GET /api/categories` - List all categories
- `POST /api/categories` - Create a category

### Budgets
- `GET /api/budgets` - List all budgets
- `POST /api/budgets` - Create a budget
- `PUT /api/budgets/{id}` - Update a budget
- `DELETE /api/budgets/{id}` - Delete a budget

### Summary
- `GET /api/summary?period={week|month|year}` - Get financial summary

### AI
- `GET /api/ai/summary?period={week|month|year}` - Get AI-generated summary
- `GET /api/ai/suggestions?period={week|month|year}` - Get AI-generated suggestions

## Project Structure

```
Finance/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py          # FastAPI application
│   │   ├── database.py      # Database configuration
│   │   ├── models.py        # SQLAlchemy models
│   │   ├── schemas.py       # Pydantic schemas
│   │   └── ai_service.py    # OpenAI integration
│   ├── requirements.txt
│   ├── .env.example
│   └── run.py
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── api/             # API client
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## Notes

- Keep your OpenAI API key secure and never commit it to version control
- The database file (`finance.db`) will be created automatically on first run
- You can upgrade to PostgreSQL by changing the `DATABASE_URL` in `.env`

## License

MIT

