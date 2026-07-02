# FinTrack — Personal Finance Tracker

Full-stack personal finance management app for tracking expenses, managing budgets, recording income, and gaining spending insights.

**Live:** [fin-track-alpha-drab.vercel.app](https://fin-track-alpha-drab.vercel.app)

---

## Features

### Core
- User signup / login with email + password (JWT auth, 7-day sessions)
- Password reset flow (forgot password + reset with email link)
- **Expense tracking** — create, edit, delete, search, filter by category/date/payment method
- **Income tracking** — record earnings by source (Salary, Freelance, Investment, etc.)
- **Monthly budgets** — set category limits with 80% warning / 100% danger alerts
- **Recurring expenses** — configure weekly/biweekly/monthly/yearly auto-entries (processed hourly via cron)
- **Dashboard** — total spend, income, savings rate, top categories, payment methods, spending trend chart, category pie chart
- **Smart suggestions** — Python/Flask + Pandas service analyzes spending patterns and generates actionable tips
- **Monthly reports** — auto-generated SQLite reports with over-budget tracking
- **Data export** — download expenses or incomes as CSV
- **Admin panel** — user overview, cross-user monthly reports

### Security
- Helmet security headers, CORS whitelist, rate limiting on auth (20/15min) and API (60/min)
- Zod request validation on all mutation endpoints
- bcrypt password hashing (salt rounds: 10)
- Credentials never committed — `.env` in `.gitignore`, `.env.example` provided
- Python service protected by shared API key

### Architecture
- 3-service architecture: Next.js 16 (frontend) → Express 5 (backend) → Flask (suggestions)
- MongoDB Atlas (primary data) + SQLite (monthly reports via sql.js)
- Recurring expense processor runs on startup and every hour via `setInterval`
- Structured logging with pino + morgan

---

## Project structure

```
backend/                Node.js + Express 5 API (port 4000)
  src/
    config/             DB connection, env validation
    controllers/        Route handlers
    data/               DAO layer (MongoDB + local store)
    middleware/         Auth, admin, error handler, rate limiter, validation
    models/             Mongoose schemas (User, Expense, Budget, Income, RecurringExpense)
    routes/             API route definitions
    scripts/            Demo data seeder
    services/           Reporting, insights, email, recurring processor
    utils/              JWT tokens, formatters
    validation/         Zod schemas

frontend/               Next.js 16 App Router (port 3000)
  src/
    app/                Pages (/, /signin, /signup, /dashboard, /forgot-password, /reset-password)
    components/
      auth/             AuthScreen, SplashScreen, HomeExperience
      charts/           PieChart, TrendChart
      dashboard/        DashboardShell, IncomePanel, RecurringPanel
      marketing/        LandingPage, ThreeHeroScene
      shared/           ThemeToggle
    lib/                API clients (auth, finance)

python-service/         Flask + Pandas suggestion engine (port 5001)
  app.py                /suggestions endpoint, spending analysis
```

---

## Quick start

### 1. Backend

```bash
cd backend
cp .env.example .env    # Edit with your MongoDB URI + JWT secret
npm install
npm run dev             # http://localhost:4000
```

Optional demo data:

```bash
npm run seed            # Seeds user@example.com / admin@example.com
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev             # http://localhost:3000
```

### 3. Python suggestion service

```bash
cd python-service
cp .env.example .env    # Set API_KEY to match backend
pip install -r requirements.txt
python app.py           # http://localhost:5001
```

### 4. Docker (all services)

```bash
docker compose up       # Starts MongoDB, backend, frontend, python-service
```

---

## Environment variables

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `4000` | Server port |
| `MONGODB_URI` | **Yes** | — | MongoDB Atlas connection string |
| `JWT_SECRET` | **Yes** | — | 64-char hex secret for token signing |
| `CLIENT_ORIGIN` | No | `http://localhost:3000` | CORS allowed origin |
| `REPORTS_DB_PATH` | No | `./data/reports.db` | SQLite reports file |
| `PYTHON_SERVICE_URL` | No | `http://localhost:5001` | Suggestions service URL |
| `PYTHON_SERVICE_API_KEY` | No | — | Shared key for Python service auth |
| `MAIL_DRIVER` | No | `log` | `log` prints to console, `smtp` sends real email |
| `SMTP_HOST` | Conditional | — | SMTP server for password reset emails |
| `SMTP_USER` | Conditional | — | SMTP username |
| `SMTP_PASS` | Conditional | — | SMTP password |
| `APP_URL` | No | `http://localhost:3000` | Frontend URL for reset links |

### Frontend (`frontend/.env.local`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | No | `http://localhost:4000/api` | Backend API URL |
| `API_PROXY_TARGET` | No | — | Next.js rewrites target (alternative to direct URL) |

### Python service (`python-service/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `5001` | Server port |
| `API_KEY` | No | — | Must match backend `PYTHON_SERVICE_API_KEY` |

---

## Demo credentials

After running `npm run seed`:

| Role | Email | Password |
|---|---|---|
| User | `user@example.com` | `123456` |
| Admin | `admin@example.com` | `123456` |

---

## API endpoints

### Auth (`/api/auth`)
- `POST /signup` — Create account
- `POST /login` — Sign in
- `GET /me` — Current user (auth)
- `PATCH /profile` — Update profile
- `PATCH /email` — Change email
- `PATCH /password` — Change password
- `DELETE /me` — Delete account
- `POST /forgot-password` — Request reset link
- `POST /reset-password` — Reset password with token

### Expenses (`/api/expenses`)
- `GET /` — List (query: `search`, `category`, `paymentMethod`, `month`, `from`, `to`)
- `POST /` — Create
- `PUT /:id` — Update
- `DELETE /:id` — Delete

### Income (`/api/incomes`)
- `GET /` — List (query: `month`)
- `POST /` — Create
- `PUT /:id` — Update
- `DELETE /:id` — Delete

### Budgets (`/api/budgets`)
- `GET /` — List (query: `month`)
- `POST /` — Upsert
- `DELETE /:category` — Delete

### Recurring expenses (`/api/recurring`)
- `GET /` — List (query: `active`)
- `POST /` — Create
- `PUT /:id` — Update
- `PATCH /:id/toggle` — Pause/resume
- `DELETE /:id` — Delete

### Dashboard (`/api/dashboard`)
- `GET /summary` — Monthly summary with income, spend, savings rate, charts
- `GET /reports` — Monthly reports

### Admin (`/api/admin`)
- `GET /overview` — User spending overview

### Export (`/api/export`)
- `GET /csv?type=expenses|incomes&month=YYYY-MM` — CSV download

### Health
- `GET /api/health` — Basic health
- `GET /api/health/full` — Full health (MongoDB, Python service checks)

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Backend | Node.js, Express 5, Mongoose, Zod, sql.js |
| Suggestions | Python 3, Flask 3, Pandas 2 |
| Database | MongoDB Atlas, SQLite |
| Auth | JWT (jsonwebtoken), bcryptjs |
| Security | Helmet, express-rate-limit, CORS |
| Logging | Pino, Morgan |
