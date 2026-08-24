# Coinwise rewards dashboard

This repository contains a consumer credit-card transaction and rewards dashboard. The FastAPI/PostgreSQL foundation and the Next.js visual foundation are implemented; dashboard features will be connected in the next phase.

## Stack

- FastAPI, Pydantic, SQLAlchemy 2, PostgreSQL 16+
- Planned frontend: Next.js, React, TypeScript, custom CSS, Recharts

## Local backend setup

1. Create a PostgreSQL database named `credit_rewards`.
2. From `backend/`, copy `..\\.env.example` to `.env` and update `DATABASE_URL` if needed.
3. From `backend/`, create a virtual environment and install dependencies:

   ```powershell
   python -m venv .venv
   .\.venv\Scripts\python -m pip install -r requirements.txt
   ```

4. Seed schema, the demo user, all 10,000 supplied transactions, and rewards:

   ```powershell
   .\.venv\Scripts\python seed.py
   ```

5. Start the API:

   ```powershell
   .\.venv\Scripts\python -m uvicorn app.main:app --reload
   ```

API documentation is then available at `http://localhost:8000/docs`.

## Local frontend setup

1. From `frontend/`, copy `.env.local.example` to `.env.local`.
2. Install and start the app:

   ```powershell
   pnpm install
   pnpm dev
   ```

3. Open `http://localhost:3000`. Use `pnpm build` for a production build.

## API

- `GET /health`
- `GET /api/transactions` with page, limit, search, category, status, date_from, date_to, min_amount, max_amount, sort_by, and sort_order
- `GET /api/transactions/{id}`
- `GET /api/analytics/category`
- `GET /api/analytics/monthly`
- `GET /api/rewards/balance`
- `GET /api/rewards`
- `POST /api/rewards/redeem` with `{ "reward_id": 1 }`

## Status

Done: normalized PostgreSQL schema, repeatable seed process, transaction and analytics APIs, reward balance/catalogue/redemption APIs, typed frontend API client, reusable UI primitives, responsive dashboard shell, and a manual transaction table with server-driven search, combined filters, sorting, pagination, loading/empty/error states, and a focus-trapped detail modal. The rewards UI includes a live balance, catalogue, affordability states, focus-trapped confirmation modal, safe backend-confirmed balance update, and success/error recovery states. Spending analytics include category and monthly charts; selecting a category slice filters the transaction table. Redemption service tests cover valid, invalid, and insufficient-balance flows.

Not done: deployment/demo video and integration tests against a disposable PostgreSQL database.
