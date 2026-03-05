# How to Update the App & Add Features

## How the app is structured

- **Backend** (`backend/app/`): FastAPI in `main.py`, models in `models.py`, request/response shapes in `schemas.py`, DB in `database.py`, AI in `ai_service.py`.
- **Frontend** (`frontend/src/`): React in `App.tsx`, one component per screen in `components/`, API calls in `api/client.ts`.

To add or change behavior:

1. **New API (e.g. new endpoint):** Add the route in `backend/app/main.py`, add any new Pydantic models in `schemas.py` or new DB tables in `models.py` if needed.
2. **New UI (e.g. new tab or button):** Add or edit a component in `frontend/src/components/`, and in `App.tsx` add a tab or link if it’s a new page.
3. **Call API from UI:** Use the existing `api` client from `api/client.ts` (e.g. `api.get('/transactions')`, `api.post('/transactions', body)`).
4. **Restart backend** after changing backend code or `.env` (see `.cursor/rules/restart-backend.mdc`).

---

## Suggested features (by priority)

### High priority (most useful next)

| Feature | Why it’s useful | Where to add |
|--------|------------------|--------------|
| **Export to CSV** | Backup, taxes, Excel analysis | ✅ Done: Transactions list has “Export CSV”. |
| **Search transactions** | Find by description or category | Backend: optional `search` query on `GET /transactions`. Frontend: search box in `TransactionList`. |
| **Date range filter** | See a specific month or custom range | Backend: already supports `start_date` / `end_date`. Frontend: add date inputs in `TransactionList` and pass params. |
| **Input validation** | Avoid bad data (e.g. negative amounts, future dates) | Backend: stricter rules in `schemas.py` or in the route; return 422 with a clear message. |

### Medium priority

| Feature | Why it’s useful | Where to add |
|--------|------------------|--------------|
| **Recurring transactions** | Rent, subscriptions, salary | New model e.g. `RecurringTransaction`; cron or scheduled job to create transactions; UI to manage recurring items. |
| **Savings / goals** | Track progress toward a target | New model e.g. `Goal` (name, target, current); endpoint + small dashboard widget. |
| **Dashboard date range** | Summary for “last 7 days” or custom range | Backend: summary already supports period/params. Frontend: dropdown or date picker in `Dashboard.tsx`. |
| **Pagination** | Large transaction lists | Backend: `GET /transactions` already has `skip`/`limit`; return e.g. `total` count. Frontend: “Load more” or page numbers. |

### Lower priority

| Feature | Why it’s useful | Where to add |
|--------|------------------|--------------|
| **Dark mode** | Comfort / accessibility | CSS variables + a toggle in `App.tsx` or a small settings component. |
| **Multiple accounts** | Separate work vs personal | New `Account` model and link transactions to an account; filter by account in UI. |
| **Backup / restore** | Move data or recover | Backend: export DB or JSON; import endpoint. Frontend: Settings page with “Backup” / “Restore” buttons. |
| **Categories management** | Add/edit/delete categories | Backend: already has category endpoints. Frontend: small “Categories” tab or modal to list/create/delete. |

---

## Quick reference: add a new endpoint

1. **Backend** (`backend/app/main.py`):
   ```python
   @app.get("/api/your-path")
   def your_endpoint(db: Session = Depends(get_db)):
       # use db, return dict or list
       return {"data": "..."}
   ```
2. **Frontend:**  
   `const res = await api.get('/your-path')` then use `res.data`.
3. Restart the backend after changes.

---

## Quick reference: add a new tab/page

1. **Frontend** (`App.tsx`): Add a button in `nav-tabs` and a condition in `app-main`, e.g. `{activeTab === 'newtab' && <YourComponent />}`.
2. Create `frontend/src/components/YourComponent.tsx` and import it in `App.tsx`.
