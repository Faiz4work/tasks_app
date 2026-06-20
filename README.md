# ✓ Tasks — React + Django (single Vercel app)

A full-stack task manager with a **React (Vite)** frontend and a **Django REST Framework** backend, deployed together as **one Vercel project**. The Django app runs as a Python serverless function under `/api`, and the React SPA is served as static files from the same origin.

## Features

- 🔐 **User accounts** — register / log in with token authentication; each user only sees their own tasks
- ✅ **Core CRUD** — add, edit (double-click a title), delete, and toggle complete
- 🚩 **Priority levels** — Low / Medium / High with color-coded pills, changeable inline
- 📅 **Due dates** — optional per task, with an overdue indicator
- 🔎 **Search & filter** — text search plus filter by status (all / active / completed) and by priority
- 🌙 Clean, responsive dark UI

## Tech stack

| Layer    | Tech                                                        |
| -------- | ----------------------------------------------------------- |
| Frontend | React 18, Vite                                              |
| Backend  | Django 5, Django REST Framework, Token auth                 |
| Database | Neon Postgres in production · SQLite locally (zero-config)  |
| Hosting  | Vercel (`@vercel/python` + `@vercel/static-build`)          |

## Project structure

```
.
├── api/
│   └── index.py            # Vercel serverless entry → Django WSGI app
├── backend/
│   ├── manage.py
│   ├── taskproject/        # Django project (settings, urls, wsgi)
│   └── tasks/              # Tasks app: models, serializers, views, urls
├── frontend/
│   ├── package.json
│   ├── vite.config.js      # dev proxy: /api → :8000
│   └── src/                # React app (App, Login, TaskForm, TaskItem, api.js)
├── requirements.txt        # Python deps (installed by Vercel)
├── vercel.json             # Build + routing config
├── .env.example
└── README.md
```

---

## Local development

You'll run the backend and frontend in two terminals.

### 1. Backend (Django)

```bash
# from the project root
python -m venv .venv
.venv\Scripts\activate            # Windows PowerShell:  .venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Locally it falls back to SQLite automatically (no DATABASE_URL needed).
set DJANGO_DEBUG=1                 # PowerShell: $env:DJANGO_DEBUG="1"
python backend/manage.py migrate
python backend/manage.py runserver
```

The API is now at `http://127.0.0.1:8000/api/`.

> Optional: `python backend/manage.py createsuperuser` to use the Django admin at `/admin/`.

### 2. Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api` to the Django server on port 8000, so there are no CORS issues.

---

## Deploying to Vercel (one app)

### Step 1 — Create a Neon Postgres database

1. Sign up at [neon.tech](https://neon.tech) (free tier) and create a project.
2. Copy the **connection string** — it looks like:
   ```
   postgresql://user:password@ep-xxxx.region.aws.neon.tech/neondb?sslmode=require
   ```

### Step 2 — Import the repo into Vercel

1. Push this project to GitHub/GitLab/Bitbucket.
2. In Vercel, **Add New → Project** and import the repo.
3. Leave the framework preset as **Other** — `vercel.json` already defines the builds. No root directory or build command changes are needed.

### Step 3 — Set environment variables (Vercel → Project → Settings → Environment Variables)

| Name                 | Value                                                        |
| -------------------- | ----------------------------------------------------------- |
| `DATABASE_URL`       | your Neon connection string                                  |
| `DJANGO_SECRET_KEY`  | a long random string (see below)                            |
| `DJANGO_DEBUG`       | `0`                                                         |

Generate a secret key:

```bash
python -c "import secrets; print(secrets.token_urlsafe(50))"
```

### Step 4 — Run the database migrations against Neon

Vercel serverless functions don't run migrations automatically, so apply them **once** from your machine (and again whenever models change):

```bash
# point Django at Neon, then migrate
set DATABASE_URL=postgresql://user:password@ep-xxxx.region.aws.neon.tech/neondb?sslmode=require
#   PowerShell:  $env:DATABASE_URL="postgresql://...sslmode=require"
pip install -r requirements.txt
python backend/manage.py migrate

# optional: create an admin user on the production DB
python backend/manage.py createsuperuser
```

### Step 5 — Deploy

Trigger a deploy (push to the connected branch, or **Deploy** in the dashboard). When it finishes:

- App + UI: `https://<your-app>.vercel.app/`
- API: `https://<your-app>.vercel.app/api/`

Because the SPA and API share an origin, the frontend just calls `/api/...` — no extra configuration.

---

## How the single-app routing works

`vercel.json` wires two builds to one domain:

- `/api/*`, `/admin/*`, `/static/*` → the Python function (`api/index.py` → Django)
- `/assets/*` and any file with an extension → static build output (Vite `dist/`)
- everything else → `index.html` (so client-side routing / refreshes work)

## API reference

All task endpoints require an `Authorization: Token <token>` header.

| Method | Endpoint                  | Description                                   |
| ------ | ------------------------- | --------------------------------------------- |
| POST   | `/api/auth/register/`     | Create account → `{ token, username }`        |
| POST   | `/api/auth/login/`        | Log in → `{ token, username }`                |
| GET    | `/api/auth/me/`           | Current user                                  |
| GET    | `/api/tasks/`             | List tasks (query: `status`, `priority`, `search`) |
| POST   | `/api/tasks/`             | Create a task                                 |
| PATCH  | `/api/tasks/{id}/`        | Update a task                                 |
| DELETE | `/api/tasks/{id}/`        | Delete a task                                 |

**Task fields:** `title` (required), `description`, `completed` (bool), `priority` (`low`/`medium`/`high`), `due_date` (`YYYY-MM-DD` or null).

Query params on `GET /api/tasks/`:

- `status` = `active` | `completed`
- `priority` = `low` | `medium` | `high`
- `search` = case-insensitive match on title/description

---

## Notes

- Locally, no `DATABASE_URL` means Django uses SQLite — handy for quick testing.
- The Django admin works fully in local development. On Vercel its CSS may be unstyled because `collectstatic` isn't run in the serverless build; manage data from your local admin pointed at Neon instead if you need the styled admin.
