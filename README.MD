# PulseWave News AI 🌊

> An AI-powered newsroom: a self-hosted RSS aggregator with AI summarization and a chat assistant ("Pulse AI") for exploring the news.

## Overview

PulseWave News AI ingests articles from 54 RSS feeds across 8 categories (Tech, Finance, World, Health, Culture, Sports, Environment, Science) on a daily schedule, summarizes each one, and lets users browse, filter, search, and chat with an AI assistant about what's happening. Everything — the AI summarization and the chat assistant — works out of the box in a deterministic **mock mode** with no API key required, and goes live the moment you set `OPENAI_API_KEY`.

## Architecture

A React SPA talking to a Django REST API, backed by Postgres and Redis:

```
News-AI/
├── frontend/                       # React 18 + TypeScript + Vite + shadcn/ui
│   ├── src/
│   │   ├── pages/                  # Home, Login, Signup, Dashboard, NotFound
│   │   ├── components/             # NavBar, NewsletterList, ChatPanel, ArticleDialog, ...
│   │   ├── hooks/                  # useAuth, useChat
│   │   ├── context/                # UIContext (chat panel open/close state)
│   │   ├── lib/api.ts              # Typed API client (auth/news/chat)
│   │   └── test/                   # Vitest setup + render helpers
│   └── e2e/                        # Playwright end-to-end specs
│
├── backend/AI_News/                # Django 4.2 + Django REST Framework
│   ├── AI_News/                    # Project settings, urls, Celery app
│   ├── accounts/                   # Custom email-based user model, session auth API
│   ├── news/                       # Feed/Article models, RSS ingestion (Celery), articles API
│   └── ai_agent/                   # LLM wrapper (OpenAI or mock), chat API
│
├── docker-compose.yml              # Full stack: frontend, backend, db, redis, celery
├── requirements.txt / -dev.txt     # Backend dependencies
└── .env.example                    # Every environment variable, documented
```

## Features

- **RSS ingestion**: `Feed`/`Article` models, deduped by GUID, fetched daily via Celery Beat. Per-feed failures are isolated — one dead feed doesn't block the rest.
- **AI summarization**: runs automatically on ingest (not on page load), via `ai_agent/llm.py` — OpenAI by default, or a deterministic extractive-summary mock when no key is configured.
- **Pulse AI chat**: keyword/category retrieval over ingested articles as LLM context; mock mode gives live, data-aware answers (not just canned text) using real article counts and titles.
- **Auth**: session + CSRF based (not JWT), a custom email-based user model with a `visitor`/`vip` role.
- **Article reader**: full-article dialog with AI summary, tags, and a link to the original source.
- **Category filtering & search** across all 8 categories.

## Quick start (Docker)

```bash
cp .env.example .env    # fill in SECRET_KEY and DB_PASSWORD at minimum
docker compose up --build
```

- Frontend: http://localhost
- Backend admin: http://localhost/admin/
- API: http://localhost/api/

Migrations and static files are handled automatically on container startup. Seed the RSS feeds once the stack is up:

```bash
docker compose exec backend python manage.py seed_feeds
```

Feeds are fetched automatically once a day via Celery Beat, or trigger a fetch immediately:

```bash
docker compose exec backend python manage.py shell -c \
  "from news.tasks import fetch_all_feeds; fetch_all_feeds()"
```

## Local development (without Docker)

### Backend

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt   # includes test/lint tooling
cp .env.example .env                   # set DB_* to a local Postgres, DB_HOST=localhost
cd backend/AI_News
python manage.py migrate
python manage.py seed_feeds
python manage.py runserver
```

Celery (only needed if you want RSS ingestion to actually run locally):

```bash
celery -A AI_News worker -l info
celery -A AI_News beat -l info
```

### Frontend

```bash
cd frontend
npm install
npm run dev   # http://localhost:8080, proxies /api to localhost:8000
```

## Environment variables

See `.env.example` for the full, documented list. Key ones:

| Variable | Purpose | Default |
|---|---|---|
| `SECRET_KEY` | Django secret key | insecure dev fallback — **set a real value for any deployment** |
| `DEBUG` | Django debug mode | `False` |
| `ALLOWED_HOSTS` | Comma-separated allowed hosts | `localhost,127.0.0.1` |
| `DB_NAME`/`DB_USER`/`DB_PASSWORD`/`DB_HOST`/`DB_PORT` | Postgres connection | — |
| `OPENAI_API_KEY` | Enables live AI summarization/chat | unset → mock mode |
| `LLM_PROVIDER` | Force `openai` or `mock` | auto (based on whether a key is set) |
| `CORS_ALLOWED_ORIGINS` / `CSRF_TRUSTED_ORIGINS` | Only needed for local dev (Vite is a different origin than Django) | `localhost:8080` |
| `CELERY_BROKER_URL` / `CELERY_RESULT_BACKEND` | Redis connection | `redis://localhost:6379/0` |

## API reference

All endpoints are under `/api/`. Session + CSRF based — call `GET /api/auth/csrf/` first to obtain a CSRF cookie, then send it back as the `X-CSRFToken` header on mutating requests.

| Endpoint | Method | Auth | Description |
|---|---|---|---|
| `/api/auth/csrf/` | GET | — | Sets the CSRF cookie |
| `/api/auth/register/` | POST | — | Create an account (`email`, `first_name`, `last_name`, `password`, `password2`) |
| `/api/auth/login/` | POST | — | `email`, `password`, `remember` (session-only vs 30-day cookie) |
| `/api/auth/logout/` | POST | session | — |
| `/api/auth/me/` | GET | session | Current user |
| `/api/articles/` | GET | — | Paginated; `?category=Tech`, `?search=...` |
| `/api/articles/{id}/` | GET | — | Full article, including content |
| `/api/chat/` | POST | — | `{"message": "..."}` → `{"content": "..."}` |

## Testing

```bash
# Backend (from backend/AI_News/, with requirements-dev.txt installed)
ruff check .
pytest

# Frontend
cd frontend
npm run lint
npm test              # Vitest + React Testing Library
npm run test:e2e       # Playwright — needs the full stack already running
```

CI (`.github/workflows/ci.yml`) runs backend lint+tests and frontend lint+tests+build on every PR.

## Tech stack

**Backend**: Django 4.2, Django REST Framework, PostgreSQL, Celery + Redis, feedparser, OpenAI SDK (optional), gunicorn + WhiteNoise.
**Frontend**: React 18, TypeScript, Vite, shadcn/ui + Radix, TanStack Query, react-router-dom, Tailwind CSS.
**Infra**: Docker Compose, nginx, GitHub Actions.

---

**Built with ❤️ for news enthusiasts who value both speed and depth.**
