# Deploy the Finance App (Free Options)

This guide covers **free** ways to host the backend and frontend so you can use the app from anywhere.

---

## Overview

| Part      | What to deploy | Free options |
|-----------|----------------|--------------|
| **Backend** | FastAPI (Python) | Render, Railway, Fly.io |
| **Frontend** | React (Vite)   | Vercel, Netlify, Cloudflare Pages |
| **Database** | SQLite or Postgres | SQLite on same server (ephemeral) or Neon / Supabase (persistent) |

**Recommended free stack:** Backend on **Render**, Frontend on **Vercel**, Database: **SQLite on Render** (simplest; data may reset on cold starts) or **Neon** (free Postgres, persistent).

---

## Option A: Render (Backend) + Vercel (Frontend) — Easiest

### 1. Prepare the repo

- Push your project to **GitHub** (if not already).
- Backend and frontend can be in the **same repo** (monorepo) or separate. Below assumes **one repo** with `backend/` and `frontend/`.

### 2. Deploy backend on Render

1. Go to [render.com](https://render.com) and sign up (free).
2. **New → Web Service**.
3. Connect your GitHub repo.
4. Settings:
   - **Root Directory:** `backend`
   - **Runtime:** Python 3
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. **Environment variables** (in Render dashboard):
   - `DATABASE_URL` = `sqlite:///./finance.db` (or a Neon Postgres URL for persistence — see Option B).
   - `OPENAI_API_KEY` = your OpenAI API key.
   - `CORS_ORIGINS` = `https://your-frontend.vercel.app` (replace with your real Vercel URL after step 3).
6. Deploy. Note the URL, e.g. `https://finance-api-xxxx.onrender.com`.

**Note:** On free tier, the server sleeps after inactivity; the first request may be slow. SQLite on Render is **ephemeral** (can be reset on redeploy/cold start). For persistent data, use Neon (Option B).

### 3. Deploy frontend on Vercel

1. Go to [vercel.com](https://vercel.com) and sign up (free).
2. **Add New → Project** and import your GitHub repo.
3. Settings:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. **Environment variable:**
   - `VITE_API_URL` = your Render backend URL, e.g. `https://finance-api-xxxx.onrender.com` (no trailing slash).
5. Deploy. Note the URL, e.g. `https://finance-app.vercel.app`.

### 4. Point backend at frontend (CORS)

In Render, set:

- `CORS_ORIGINS` = `https://finance-app.vercel.app` (your real Vercel URL).

Redeploy the backend if you didn’t set it before.

---

## Option B: Persistent database with Neon (free Postgres)

To keep data across redeploys and cold starts:

1. Create a free account at [neon.tech](https://neon.tech) and create a database.
2. Copy the connection string (e.g. `postgresql://user:pass@ep-xxx.region.aws.neon.tech/neondb?sslmode=require`).
3. In **Render** (backend) environment variables, set:
   - `DATABASE_URL` = that Neon connection string.
4. Install the Postgres driver in the backend:
   ```bash
   cd backend
   pip install psycopg2-binary
   ```
   Add `psycopg2-binary` to `backend/requirements.txt`.
5. Redeploy the backend on Render.

SQLAlchemy already uses `DATABASE_URL`; no code change needed. Data will persist.

---

## Option C: Other free hosts

- **Backend:** [Railway](https://railway.app), [Fly.io](https://fly.io) — same idea: set `DATABASE_URL`, API keys, and `CORS_ORIGINS`; start with `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
- **Frontend:** [Netlify](https://netlify.com) or [Cloudflare Pages](https://pages.cloudflare.com) — build from `frontend/`, set `VITE_API_URL` to your backend URL.
- **Database:** [Supabase](https://supabase.com) (free Postgres) — use its connection string as `DATABASE_URL` and add `psycopg2-binary` (or `asyncpg` if you switch to async).

---

## Environment variables checklist

**Backend (e.g. Render):**

| Variable         | Required | Example |
|------------------|----------|---------|
| `DATABASE_URL`   | Yes      | `sqlite:///./finance.db` or Neon/Postgres URL |
| `OPENAI_API_KEY` | Yes | Your OpenAI API key |
| `CORS_ORIGINS`   | Yes in prod | `https://your-app.vercel.app` |

**Frontend (e.g. Vercel):**

| Variable      | Required | Example |
|---------------|----------|---------|
| `VITE_API_URL` | Yes in prod | `https://your-backend.onrender.com` |

---

## After deployment

1. Open the **frontend** URL (e.g. Vercel).
2. Add a transaction; if it appears and the dashboard updates, backend and CORS are correct.
3. If you see CORS or network errors, double-check `CORS_ORIGINS` on the backend and `VITE_API_URL` on the frontend (and that you redeployed after changing env vars).

---

## Quick reference

- **Backend start command (production):** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Frontend build:** `npm run build` in `frontend/`
- **CORS:** Backend reads `CORS_ORIGINS` (comma-separated list of allowed frontend URLs).
- **API base URL:** Frontend uses `VITE_API_URL` at build time; requests go to `{VITE_API_URL}/api`.
