# Triage — Bug Tracking & Intelligent Routing Platform

[![Backend Tests](https://img.shields.io/badge/pytest-19%20passed-18181b)](docs/TESTING.md)
[![E2E Tests](https://img.shields.io/badge/playwright-7%20passed-18181b)](docs/TESTING.md)
[![License](https://img.shields.io/badge/license-MIT-52525b)](LICENSE)

**Triage** is a single-issue-first bug tracking and engineering routing platform. It pairs a calm, dense React UI (inspired by Linear, GitHub Issues, and Sentry) with a FastAPI backend, TF-IDF + Logistic Regression routing, entropy-based uncertainty scoring, duplicate detection, and a human-in-the-loop review queue.

> **Live Web App:** [albert101255.github.io/bug-report-classifier](https://albert101255.github.io/bug-report-classifier/)
> **Live API:** [triage-bug-classifier-api.onrender.com/docs](https://triage-bug-classifier-api.onrender.com/docs) · Health: [`/health`](https://triage-bug-classifier-api.onrender.com/health)
> *Note: Render free-tier instances sleep when idle, so the first request may take ~30 seconds to wake up.*

---

## Demo Accounts (Seeded Automatically)

On startup, the backend seeds an initial workspace (`Acme Engineering`), default project (`TRIAGE`), 10 routing teams (`BL-101` through `BL-110`), and two ready-to-use accounts. The login page includes one-click demo sign-in buttons for both roles:

| Role | Email | Password | Access |
| :--- | :--- | :--- | :--- |
| **Admin (`ORG_ADMIN`)** | `admin@triage.local` | `password123` | Overview, Issues, Review queue, Analytics, Teams & projects, Model, Settings |
| **QA Reporter (`DEVELOPER`)** | `qa@triage.local` | `password123` | Issue explorer, New issue submission with live routing preview |

---

## Key Features

- **Neutral, High-Density UI:** Light-first workspace with `#FAFAFA` canvas, hairline `1px` borders, solid graphite primary actions, muted semantic badges, `Inter` + `JetBrains Mono` typography, and `tabular-nums` alignment across KPIs and tables.
- **Single-Issue-First Reporting & Live Preview:** Debounced team routing suggestions, entropy-based uncertainty scores, signal terms, and Jaccard duplicate detection as you type.
- **Human-in-the-Loop Review Queue:** Low-confidence predictions route to the Triage Review Inbox where admins can approve or override team assignments with a reason.
- **Defect Lifecycle & Audit Trail:** Full status workflow (`NEW`, `TRIAGE`, `IN_PROGRESS`, `FIXED`, `VERIFICATION`, `CLOSED`, `REOPENED`), threaded comments, and immutable `AuditEvent` history.
- **Multi-Tenant Organizations & RBAC:** Tenant isolation across organizations, projects, and teams with JWT auth and role-based access control.
- **Analytics & Model View:** Database-backed issue volume, team workload, severity/status breakdowns (Recharts), and model metadata with baseline retraining control.
- **Deterministic Fallback:** When ML artifacts are unavailable, routing falls back to keyword rules so bug reporting remains uninterrupted.

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS v4, TanStack Query, React Router, Recharts, Lucide React
- **Backend:** FastAPI, SQLAlchemy 2.0 (async), Alembic, Pydantic v2, JWT + bcrypt
- **ML:** scikit-learn (TF-IDF + Logistic Regression), joblib, NumPy
- **Data & Infra:** PostgreSQL (SQLite fallback for local dev/tests), Redis, Celery, Docker Compose, Prometheus, Grafana

---

## Architecture

```mermaid
graph TD
    UI[React 18 + TypeScript SPA] --> API[FastAPI Backend]
    API --> Auth[JWT Auth & Tenant RBAC]
    API --> Triage[Triage & Dedup Services]
    Triage --> ML[TF-IDF + Logistic Regression]
    Triage --> Fallback[Keyword Fallback Rules]
    API --> ORM[SQLAlchemy 2.0 Async]
    ORM --> DB[(PostgreSQL / SQLite)]
    API --> Metrics[Prometheus /metrics]
    API --> GitHub[GitHub Issues REST API]
```

### Current Implementation Notes
- **Baseline ML Dataset:** The bundled model in `saved_models/tfidf_model/` is trained on 60 seed examples across 10 teams (`48` train / `12` val, `66.7%` validation accuracy, `0.613` macro F1). It demonstrates the uncertainty-routing and human-override pipeline rather than production-scale classification accuracy.
- **Background Tasks & Metrics:** Docker Compose provisions Redis, Celery, Prometheus, and Grafana. Currently, `POST /api/v1/models/retrain` executes synchronously in the API handler and custom counters in `backend/app/metrics.py` are prepared for wiring into the prediction flow.

---

## Quick Start (Local Development)

### 1. Backend
```bash
git clone https://github.com/Albert101255/bug-report-classifier.git
cd bug-report-classifier

python -m venv venv
source venv/bin/activate
pip install -r requirements.txt -r requirements-dev.txt

alembic upgrade head
python scripts/train_baseline.py

uvicorn app.main:app --app-dir backend --port 8000 --reload
```
- API docs: `http://127.0.0.1:8000/docs`
- Health check: `http://127.0.0.1:8000/health`

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://127.0.0.1:3000/login` and click either demo account to sign in.

### 3. Docker Compose
```bash
cp .env.example .env
docker compose up -d --build
```
Services: frontend (`:3000`), API (`:8000`), Prometheus (`:9090`), Grafana (`:3001`), PostgreSQL, Redis, Celery worker.

---

## Testing & Build

```bash
# Backend tests (19 passed)
./venv/bin/pytest backend/tests/ tests/test_api.py -v

# Frontend type-check & production build
cd frontend && npm run build
```

---

## Documentation Index

- [Architecture & Data Model](docs/ARCHITECTURE.md)
- [API Reference](docs/API_DOCS.md)
- [Deployment & Kubernetes Guide](docs/DEPLOYMENT.md)
- [Security & RBAC](docs/SECURITY.md)
- [Testing Strategy](docs/TESTING.md)
- [ML Evaluation](docs/ML_EVALUATION.md)
- [Architecture Decision Records](docs/DECISIONS.md)
- [Rebuild Audit](docs/REBUILD_AUDIT.md)

---

## License

MIT — see [LICENSE](LICENSE).
