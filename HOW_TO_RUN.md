# 🚀 How to Run the Personal Finance App

## TL;DR (Too Long; Didn't Read)

1. **Get OpenAI API Key**: https://platform.openai.com/api-keys
2. **Setup Backend**: Run `setup_backend.bat` (Windows) or follow manual steps
3. **Create `.env` file** in `backend/` folder with your OpenAI API key
4. **Run Backend**: `cd backend && venv\Scripts\activate && python run.py`
5. **Setup Frontend**: Run `setup_frontend.bat` or `cd frontend && npm install`
6. **Run Frontend**: `cd frontend && npm run dev`
7. **Open Browser**: http://localhost:3000

---

## 📋 Detailed Steps

### Step 1: Prerequisites

Check if you have everything:
```bash
python --version  # Should be 3.8 or higher
node --version    # Should be 16 or higher
npm --version     # Should come with Node.js
```

**If missing:**
- Python: https://www.python.org/downloads/
- Node.js: https://nodejs.org/

---

### Step 2: Get OpenAI API Key

1. Visit: https://platform.openai.com/api-keys
2. Sign up or log in
3. Create a new API key
4. **Copy the key** - you'll need it!

---

### Step 3: Setup Backend

#### Windows (Easy Way):
```bash
setup_backend.bat
```

#### Manual Way:
```bash
# 1. Go to backend folder
cd backend

# 2. Create virtual environment
python -m venv venv

# 3. Activate it
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# 4. Install dependencies
pip install -r requirements.txt
```

#### Create `.env` File:

In the `backend` folder, create a file named `.env` (no extension) with:
```
OPENAI_API_KEY=your_actual_key_here
DATABASE_URL=sqlite:///./finance.db
```

Replace `your_actual_key_here` with your OpenAI API key from Step 2.

---

### Step 4: Run Backend

```bash
cd backend
venv\Scripts\activate  # or: source venv/bin/activate
python run.py
```

✅ You should see: `INFO: Uvicorn running on http://0.0.0.0:8000`

**Keep this terminal open!**

---

### Step 5: Setup Frontend

#### Windows (Easy Way):
Open a **NEW terminal** and run:
```bash
setup_frontend.bat
```

#### Manual Way:
```bash
# 1. Go to frontend folder (in NEW terminal)
cd frontend

# 2. Install dependencies
npm install
```

---

### Step 6: Run Frontend

```bash
cd frontend
npm run dev
```

✅ You should see: `Local: http://localhost:3000/`

---

### Step 7: Open the App

1. Open your browser
2. Go to: **http://localhost:3000**
3. 🎉 You're done!

---

## 🎯 Running Both Servers (Windows)

**Easiest way** - Use the run script:
```bash
run_app.bat
```

This starts both backend and frontend in separate windows automatically!

---

## 📝 Daily Usage

### Starting the App:

**Terminal 1 (Backend):**
```bash
cd backend
venv\Scripts\activate
python run.py
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

Then open: http://localhost:3000

---

## 🛠️ Troubleshooting

### "python: command not found"
- Install Python from python.org
- Make sure to check "Add Python to PATH" during installation

### "npm: command not found"
- Install Node.js from nodejs.org
- Restart terminal after installation

### "OPENAI_API_KEY not found"
- Make sure `.env` file exists in `backend/` folder
- Check that file is named exactly `.env` (not `.env.txt`)
- Verify the key is correct (no extra spaces)

### "Port 8000 already in use"
- Another service is using port 8000
- Stop that service or change port in `backend/run.py`

### "Port 3000 already in use"
- Vite will automatically use port 3001, 3002, etc.
- Check the terminal output for the actual port

### "ModuleNotFoundError"
- Make sure virtual environment is activated
- Run `pip install -r requirements.txt` again

### Frontend can't connect to backend
- Make sure backend is running on port 8000
- Check backend terminal for errors
- Verify CORS settings in `backend/app/main.py`

---

## ✅ Verification

After setup, you should be able to:

1. ✅ See backend API docs at: http://localhost:8000/docs
2. ✅ See frontend app at: http://localhost:3000
3. ✅ Add a transaction in the app
4. ✅ View it in the transactions list
5. ✅ See dashboard with your data

---

## 📚 More Help

- **Detailed Guide**: See [QUICK_START.md](QUICK_START.md)
- **Architecture**: See [ARCHITECTURE.md](ARCHITECTURE.md)
- **Requirements**: See [REQUIREMENTS.md](REQUIREMENTS.md)

---

**Need help?** Check the error messages in your terminal - they usually tell you what's wrong!


