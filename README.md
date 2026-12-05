# Mini Wiki — Internal Knowledge Base Portal

A full-stack knowledge base where teams create, organise, version and search internal articles. It has role-based access control for **ADMIN**, **EDITOR** and **VIEWER** users.

| Layer    | Stack |
|----------|-------|
| Frontend | React 19, React Router 7, Axios, Context API, Vite, plain CSS3 (light/dark themes, responsive) |
| Backend  | Python 3.11+ (tested on 3.11, written for 3.14), FastAPI, SQLAlchemy 2, Pydantic 2, PyJWT, Passlib, Uvicorn |
| Database | SQLite (created and seeded automatically) |

---

## Quick start

You need **Python 3.11+** and **Node.js 20.19+**. Run the backend and the frontend in two terminals.

### 1. Backend (port 8000)

```bash
cd backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

On first start the app creates `backend/mini_wiki.db` and seeds it with demo data.

* Swagger UI: http://localhost:8000/docs
* ReDoc: http://localhost:8000/redoc

### 2. Frontend (port 5173)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The Vite dev server proxies `/api` to `http://localhost:8000`, so no extra setup is needed.

### Running in VS Code

The repo includes `.vscode/` configuration:

* **Run:** `Ctrl+Shift+P` → *Tasks: Run Task* → **Mini Wiki: start all**. This starts the backend and frontend in their own terminal tabs. Run *Backend: install* and *Frontend: install* once first.
* **View inside VS Code:** `Ctrl+Shift+P` → *Simple Browser: Show* → `http://localhost:5173`.
* **Debug:** Run and Debug panel → **Mini Wiki: full stack** (debugs the FastAPI backend with breakpoints and starts Vite).
* **Test:** Testing tab (beaker icon) runs the pytest suite in `backend/tests`, or *Tasks: Run Test Task* → **Backend: test**.

### Tests

```bash
cd backend
pip install -r requirements-dev.txt
pytest -v
```

The suite uses a separate temporary SQLite database and never touches `mini_wiki.db`.

### Demo accounts

<<<<<<< HEAD
| Role   | Name                 | Email                            | Password    |
|--------|----------------------|-----------------------------------|-------------|
| ADMIN  | Narasimha Choppa     | narasimha.admin@miniwiki.com     | Admin@123   |
| EDITOR | Sonal Pandey         | sonal.editor@miniwiki.com        | Editor@123  |
| EDITOR | Hariskumar Panakkal  | harish.editor@miniwiki.com       | Editor@123  |
| VIEWER | Tharunteja Nakkala   | tharun.viewer@miniwiki.com       | Viewer@123  |
=======
| Role   | Email                | Password    |
|--------|----------------------|-------------|
| ADMIN  | admin@miniwiki.io    | Admin@123   |
| EDITOR | editor@miniwiki.io   | Editor@123  |
| EDITOR | marcus@miniwiki.io   | Editor@123  |
| VIEWER | viewer@miniwiki.io   | Viewer@123  |
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804

The login page has one-click buttons that fill in these accounts.

### Reseeding the database

```bash
cd backend
python seed.py --reset        # drop all tables and reseed
python -m app.utils.seed      # seed only if the database is empty
```

---

## Configuration

Copy `backend/.env.example` to `backend/.env` and adjust it.

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `sqlite:///backend/mini_wiki.db` | SQLAlchemy URL |
| `JWT_SECRET_KEY` | dev value | **Change in production** (32+ random characters) |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `480` | Token lifetime |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated list of allowed origins |
| `SEED_ON_STARTUP` | `true` | Seed demo data when the users table is empty |
| `LOG_LEVEL` | `INFO` | Logging level |
| `AI_ENABLED` | `false` | Turn the optional AI features on |
| `AI_PROVIDER` | `anthropic` | `gemini` (Google, free tier, needs a key), `ollama` (free local model, no key) or `anthropic` (Claude API, needs a key) |
| `GEMINI_API_KEY` | empty | Google Gemini API key, read only by the backend. **Never commit it** |
| `GEMINI_MODEL` | `gemini-4-hydrogen` | Gemini model used when `AI_PROVIDER=gemini` |
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama server address |
| `OLLAMA_MODEL` | `qwen2.5:7b` | Ollama model (download it with `ollama pull <model>`) |
| `ANTHROPIC_API_KEY` | empty | Anthropic API key, read only by the backend. **Never commit it** |
| `AI_MODEL` | `claude-opus-5-5` | Claude model used when `AI_PROVIDER=anthropic` |
| `AI_TIMEOUT_SECONDS` | `60` | Timeout for one AI request (use about `120` for Ollama) |
| `AI_RATE_LIMIT_PER_MINUTE` | `10` | AI requests allowed per user per minute |

Frontend: `frontend/.env.example` → `.env`. `VITE_API_URL` defaults to `/api` (the dev proxy). For a production build served from another host, set it to the full URL, for example `https://wiki-api.company.com/api`.

---

## AI features (optional)

Mini Wiki can use AI for four features with one of three providers: **Google Gemini** (free tier), a **free local model through [Ollama](https://ollama.com)**, or **Claude** (Anthropic API, paid). They are **off by default**; with AI off, the app behaves exactly as before and every AI control is hidden.

| Feature | Who | Where |
|---|---|---|
| **Automatic change summaries**: when an article is saved with an empty *Change summary*, AI describes the edit from its diff and stores it in the version history | Admin, Editor | Edit article → Save |
| **Tag & category suggestions**: suggests tags (preferring existing ones) and an existing category; the author picks what to apply | Admin, Editor | Editor sidebar → *Suggest tags & category* |
| **Ask the Wiki**: answers a question from relevant articles, with links to the sources; says so when the wiki doesn't cover it | Everyone (answers only use articles that user can read) | Sidebar → *Ask the Wiki* |
| **Writing help**: *Summarize*, *Improve clarity*, *Draft from outline* on the selection or whole content; the proposal is shown for review and editing before it is applied | Admin, Editor | Editor toolbar → *AI* |

### Turning AI on with Google Gemini (free tier)

1. Create a key at https://aistudio.google.com/apikey.
2. In `backend/.env` set `AI_ENABLED=true`, `AI_PROVIDER=gemini` and paste the key after `GEMINI_API_KEY=`.
3. Restart the backend and reload the browser.

On the free tier Google may use the text you send to improve its products, so avoid confidential content. If you hit the free quota, AI requests fail with a clear message until it resets.

### Turning AI on with Ollama (free, runs on your computer)

1. Install [Ollama](https://ollama.com) and make sure it is running.
2. Download a model: `ollama pull qwen2.5:7b` (about 4.7 GB; needs roughly 8 GB of free RAM. On smaller machines try `qwen2.5:3b` and set `OLLAMA_MODEL` to match).
3. In `backend/.env` set:
   ```env
   AI_ENABLED=true
   AI_PROVIDER=ollama
   OLLAMA_MODEL=qwen2.5:7b
   AI_TIMEOUT_SECONDS=120
   ```
4. Restart the backend and reload the browser.

Local models are slower and less accurate than Claude, but no data leaves your computer and there is no cost.

### Turning AI on with Claude

1. Get an API key from the [Anthropic Console](https://console.anthropic.com/).
2. In `backend/.env` (copy it from `backend/.env.example`; it is git-ignored), set:
   ```env
   AI_ENABLED=true
   AI_PROVIDER=anthropic
   ANTHROPIC_API_KEY=<your key>
   ```
3. Run `pip install -r requirements.txt` (adds the `anthropic` package), then restart the backend. Reload the browser; the AI controls appear.

### Turning AI off

Set `AI_ENABLED=false` (or remove the key) and restart the backend. The AI endpoints then return `503 AI_DISABLED`, `/api/ai/status` reports `{"enabled": false}` and the UI hides the AI controls. Nothing else changes.

### How it works

* The key is read only by the backend (`app/core/config.py`) and never sent to the browser. All AI calls go through `app/ai/provider.py`, the single module that talks to Anthropic, Gemini or Ollama.
* **Permissions:** Ask the Wiki retrieves articles through the existing search and `ArticleService`, run as the asking user, so viewers' answers only use published articles. Editor tools require the ADMIN or EDITOR role.
* **Retrieval:** the question is split into keywords; the existing keyword search runs once per keyword and the best-matching articles (up to 5, each cut at 12,000 characters) are sent to the model. If no article matches, the API answers "not covered" without calling the model.
* **Change summaries** run in the background after the save is committed, so saving is never slower and never fails because of AI; if the AI call fails, the default summary (`Updated content`) stays.
* **Rate limiting:** `AI_RATE_LIMIT_PER_MINUTE` requests per user per minute (`429 RATE_LIMITED` with a `Retry-After` header). The limiter is in memory, so with several backend workers each worker counts separately.
* **Data:** with `anthropic` or `gemini`, article text and questions are sent to that company's API when AI is used (with Ollama they stay on your machine). Check that this fits your organisation's data policy before enabling it.
* Errors from the AI service are returned as `502 AI_ERROR` in the normal error format.

---

## Roles & permissions

| Capability | ADMIN | EDITOR | VIEWER |
|---|:-:|:-:|:-:|
| Read, search, browse categories | ✅ | ✅ | ✅ (published only) |
| Create / edit articles | ✅ | ✅ | — |
| Publish articles | ✅ | ✅ | — |
| View version history, compare, restore | ✅ | ✅ | — |
| Archive articles, edit archived articles | ✅ | — | — |
| Soft-delete articles | ✅ | — | — |
| Create / update / delete categories | ✅ | — | — |
| Manage users and roles | ✅ | — | — |
| Ask the Wiki (AI) | ✅ | ✅ | ✅ (published only) |
| AI writing help, tag & category suggestions | ✅ | ✅ | — |

Self-registration always creates a **VIEWER**. An admin can promote users from the *User Management* page.

---

## API reference

All endpoints are under `/api`. Endpoints that need authentication expect `Authorization: Bearer <token>`.

### Authentication
| Method | Path | Description |
|---|---|---|
| POST | `/auth/register` | Register a new account (VIEWER); returns a token |
| POST | `/auth/login` | Log in; returns `{ access_token, user }` |
| GET | `/auth/me` | Current user |

### Users (Admin)
| Method | Path | Description |
|---|---|---|
| POST | `/users` | Create a user with a role |
| GET | `/users?page=&size=&search=&role=` | Paginated list of users |
| GET | `/users/{id}` | Get a user (admins, or the user themself) |
| PATCH | `/users/{id}` | Update name, role or password |
| DELETE | `/users/{id}` | Delete a user who has no authored content |

### Categories
| Method | Path | Description |
|---|---|---|
| POST | `/categories` | Create (Admin) |
| GET | `/categories?search=` | List with article counts |
| GET | `/categories/{id}` | Get |
| PUT | `/categories/{id}` | Update (Admin) |
| DELETE | `/categories/{id}` | Delete (Admin); blocked while the category has articles |

### Articles
| Method | Path | Description |
|---|---|---|
| POST | `/articles` | Create (Admin/Editor) |
| GET | `/articles` | List. Query: `page`, `size`, `category_id`, `status`, `tag`, `q`, `author_id`, `sort_by` (`title`, `created_at`, `updated_at`, `status`), `sort_order` (`asc`/`desc`) |
| GET | `/articles/search` | Search. Query: `keyword` (title, content, tags, category), `title`, `category` (name or id), `tag`, `status`, plus pagination and sorting |
| GET | `/articles/{id}` | Get |
| PUT | `/articles/{id}` | Update (Admin/Editor). **The previous content is saved automatically as a new version** |
| DELETE | `/articles/{id}` | Soft delete (Admin) |

### Versions (Admin/Editor)
| Method | Path | Description |
|---|---|---|
| GET | `/articles/{id}/versions` | Version history (newest first) |
| GET | `/articles/{id}/versions/{version_id}` | A single snapshot |
| GET | `/articles/{id}/compare?from=1&to=3` | Line diff between version numbers. Leave out `to` to compare with the current content |
| POST | `/articles/{id}/versions/{version_id}/restore` | Restore a snapshot; the current content is saved as a new version first |

### AI (optional; `503 AI_DISABLED` when AI is off)
| Method | Path | Description |
|---|---|---|
| GET | `/ai/status` | `{ "enabled": true \| false }` |
| POST | `/ai/ask` | `{ question }` → `{ answered, answer, sources[] }`. Uses only articles the user can read |
| POST | `/ai/suggest-metadata` | `{ title, content }` → suggested `tags[]` (marked `existing`) and an existing `category` (Admin/Editor) |
| POST | `/ai/write` | `{ action: summarize \| improve \| draft, text, title? }` → `{ action, text }` (Admin/Editor) |

AI endpoints are rate limited per user (`429 RATE_LIMITED`). Saving an article with an empty `change_summary` triggers a background AI summary when AI is on.

### Other
| Method | Path | Description |
|---|---|---|
| GET | `/tags?search=&limit=` | Tags ordered by usage |
| GET | `/dashboard/stats` | Counts, recent updates, top categories, activity feed |
| GET | `/health` | Health check |

### Error format

```json
{ "error": "VALIDATION_ERROR", "detail": "title: String should have at least 3 characters",
  "errors": [{ "field": "title", "message": "String should have at least 3 characters" }] }
```

---

## Architecture

### Backend: Controller → Service → Repository

```
backend/
├── requirements.txt
├── seed.py                       # python seed.py [--reset]
└── app/
    ├── main.py                   # FastAPI app, CORS, middleware, lifespan (DB init + seed)
    ├── core/                     # config (pydantic-settings), logging, exceptions, role groups
    ├── auth/                     # JWT handler, Passlib hashing, RBAC dependencies
    ├── database/                 # engine/session, declarative base, init_db
    ├── models/                   # User, Category, Article, Tag, ArticleTags, ArticleVersion
    ├── schemas/                  # Pydantic request/response models
    ├── repositories/             # data access: queries, filters, pagination
    ├── ai/                       # Anthropic provider adapter, prompts, AI rate limiter
    ├── services/                 # business rules: RBAC checks, versioning, diffing, AI features
    ├── routers/                  # HTTP controllers (thin)
    ├── middleware/               # request logging (X-Request-ID), global error handlers
    └── utils/                    # diff, text helpers, time, seed data
```

* **Routers** validate input and inject the current user and services.
* **Services** hold the business rules: status permissions, automatic versioning on update, soft delete, and the category-delete guard.
* **Repositories** hold the SQLAlchemy queries: filters, keyword search (escaped `ILIKE`), sorting and pagination.
* Passwords are hashed with Passlib `pbkdf2_sha256`. JWTs are signed HS256 tokens that carry `sub` and `role`.

#### Data model

```
users(id, name, email, password_hash, role, created_at)
categories(id, name, description, created_at, updated_at)
articles(id, title, content, status, category_id, created_by, created_at, updated_at, is_deleted)
tags(id, name)
article_tags(article_id, tag_id)
article_versions(id, article_id, version_no, title_snapshot, content_snapshot,
                 updated_by, updated_at, change_summary)
```

### Frontend

```
frontend/src/
├── api/          # axios client (JWT interceptor, 401 handling), endpoint map
├── services/     # API wrappers per resource
├── contexts/     # AuthContext, ThemeContext, ToastContext
├── hooks/        # useAuth, useTheme, useToast, useAsync, useDebounce
├── layouts/      # MainLayout (sidebar + topbar), AuthLayout
├── components/   # Sidebar, Topbar, ArticleCard/Table/Form, TagInput, DiffViewer, Modal, ...
├── pages/        # Login, Dashboard, Articles, Create/Edit, Detail, Versions, Search, Categories, Users
├── utils/        # formatters, permissions, safe markdown renderer
├── styles/       # design tokens, base, layout, components, pages
└── assets/
```

Highlights:

* A dashboard with stat cards, a status distribution, top categories, recent updates and an activity feed.
* An article list with grid and table views, debounced filtering, category and status filters, sorting, page size, and filters kept in the URL.
* A Markdown editor with a toolbar and Write / Split / Preview modes, tag chips with suggestions, and a change summary.
* An article page with a table of contents, details panel and role-aware actions (publish, archive, delete).
* Version history in a table, snapshot viewer, line diff between any two versions or the current content, and restore.
* Global search on title, content, category and tag, with highlighted matches.
* Light and dark themes, responsive layout with an off-canvas sidebar, skeleton loaders, toasts and `Ctrl+K` search.

---

## Production build

```bash
cd frontend && npm run build      # outputs frontend/dist
cd backend && uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2
```

Serve `frontend/dist` with any static web server and set `VITE_API_URL` and `CORS_ORIGINS` to match your domains.
