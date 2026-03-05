# 🚀 Quick Start Guide

## Prerequisites Check

Before starting, make sure you have:
- ✅ **Python 3.8+** installed ([Download](https://www.python.org/downloads/))
- ✅ **Node.js 16+** installed ([Download](https://nodejs.org/))
- ✅ **OpenAI API Key** ([platform.openai.com/api-keys](https://platform.openai.com/api-keys))

To check if you have them:
```bash
python --version
node --version
npm --version
```

---

## Step 1: Get OpenAI API Key

1. Go to https://platform.openai.com/api-keys
2. Sign up or log in
3. Create a new API key
4. Copy the key (you'll need it in Step 3)

---

## Step 2: Setup Backend

### Option A: Using Setup Script (Windows)
```bash
setup_backend.bat
```

### Option B: Manual Setup

1. **Open terminal in the project root**, then:
```bash
cd backend
```

2. **Create virtual environment:**
```bash
python -m venv venv
```

3. **Activate virtual environment:**
   - **Windows**: `venv\Scripts\activate`
   - **macOS/Linux**: `source venv/bin/activate`
   
   You should see `(venv)` in your terminal prompt.

4. **Install dependencies:**
```bash
pip install -r requirements.txt
```

5. **Create `.env` file** in the `backend` folder:
   - Create a new file named `.env` (no extension)
   - Add these lines:
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   DATABASE_URL=sqlite:///./finance.db
   ```
   - Replace `your_openai_api_key_here` with your actual OpenAI API key from Step 1

6. **Run the backend server:**
```bash
python run.py
```

✅ **Backend is running** when you see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
```

**Keep this terminal window open!**

---

## Step 3: Setup Frontend

### Option A: Using Setup Script (Windows)
Open a **NEW terminal window** and run:
```bash
setup_frontend.bat
```

### Option B: Manual Setup

1. **Open a NEW terminal window** (keep backend running)

2. **Navigate to frontend:**
```bash
cd frontend
```

3. **Install dependencies:**
```bash
npm install
```

4. **Start the frontend:**
```bash
npm run dev
```

✅ **Frontend is running** when you see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
```

---

## Step 4: Open the App

1. Open your browser
2. Go to: **http://localhost:3000**
3. You should see the Personal Finance Manager interface! 🎉

---

## 🎯 First Steps in the App

1. **Add a Transaction:**
   - Click "Add Transaction" tab
   - Fill in amount, description, category, and date
   - Click "Add Transaction"

2. **View Dashboard:**
   - Click "Dashboard" tab
   - See your financial overview

3. **Set a Budget:**
   - Click "Budgets" tab
   - Create a budget for a category

4. **Get AI Insights:**
   - Click "AI Insights" tab
   - View AI-generated summary and suggestions

---

## 🛠️ Troubleshooting

### Backend Issues

**Problem**: `ModuleNotFoundError` or import errors
- **Solution**: Make sure virtual environment is activated and dependencies are installed

**Problem**: `OPENAI_API_KEY not found`
- **Solution**: Check that `.env` file exists in `backend` folder and has correct key

**Problem**: Port 8000 already in use
- **Solution**: Change port in `run.py` or stop other service using port 8000

### Frontend Issues

**Problem**: `npm: command not found`
- **Solution**: Install Node.js from nodejs.org

**Problem**: Port 3000 already in use
- **Solution**: Vite will automatically use next available port (3001, 3002, etc.)

**Problem**: Can't connect to backend
- **Solution**: Make sure backend is running on port 8000

### Database Issues

**Problem**: Database file not created
- **Solution**: It will be created automatically on first run. Make sure backend has write permissions.

---

## 📝 Running in Production

### Backend (Production)
```bash
cd backend
venv\Scripts\activate  # or source venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### Frontend (Production Build)
```bash
cd frontend
npm run build
npm run preview
```

---

## 🔄 Daily Usage

1. **Start Backend:**
   ```bash
   cd backend
   venv\Scripts\activate
   python run.py
   ```

2. **Start Frontend** (in new terminal):
   ```bash
   cd frontend
   npm run dev
   ```

3. **Access app** at http://localhost:3000

---

## 📁 Project Structure

```
Finance/
├── backend/          # Python FastAPI backend
│   ├── app/         # Application code
│   ├── .env         # Environment variables (create this!)
│   └── run.py       # Server entry point
├── frontend/         # React frontend
│   ├── src/         # Source code
│   └── package.json # Dependencies
└── finance.db        # SQLite database (auto-created)
```

---

## ✅ Verification Checklist

- [ ] Python 3.8+ installed
- [ ] Node.js 16+ installed
- [ ] OpenAI API key obtained
- [ ] Backend dependencies installed
- [ ] `.env` file created with OpenAI API key
- [ ] Backend server running on port 8000
- [ ] Frontend dependencies installed
- [ ] Frontend server running on port 3000
- [ ] App opens in browser at http://localhost:3000

---

**Need Help?** Check the main README.md for more details!


