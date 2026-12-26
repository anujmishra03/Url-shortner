# Docker (WSL 2) Guide — URL Shortener

This guide adds Docker support for the existing URL Shortener without changing application source code.

## What was added

- `Dockerfile.backend` — production backend image (Node.js + Express)
- `frontend/Dockerfile` — multi-stage frontend build (Vite build + Nginx)
- `frontend/nginx.conf` — Nginx SPA routing config
- `docker-compose.yml` — local development stack (frontend + backend + MongoDB + Redis + Upstash REST adapter)
- `docker-compose.external.yml` — app-only stack for existing MongoDB Atlas / Upstash Redis
- `.dockerignore` / `frontend/.dockerignore` — build context exclusions
- `docker.env.example` — environment template (no secrets)

## Prerequisites (WSL 2)

Run all commands from a WSL Linux shell (Ubuntu), inside the project directory.

1. Docker must be available in WSL:
   - **Option A (recommended):** Docker Desktop for Windows with WSL integration enabled for your distro.
   - **Option B:** Docker Engine installed directly inside WSL.

2. Verify from WSL:

```bash
uname -a
cat /etc/os-release
docker --version
docker compose version
docker info
```

If `docker info` fails, start Docker Desktop (Option A) or the Docker daemon (Option B) and retry.

3. Project path:

This repo can be used from `/mnt/d/Url-shortner` in WSL. For better file-watch/build performance, a native WSL filesystem path (e.g. under `~/projects`) is usually faster, but `/mnt/d` works.

## Architecture (Docker)

Services in `docker-compose.yml` (local mode):

- **frontend** (`nginx:alpine`) — serves the Vite production build on port `8080`
- **backend** (`node:20-alpine`) — Express API on port `3000`
- **mongo** (`mongo:7`) — local MongoDB with a persistent Docker volume
- **redis** (`redis:7-alpine`) — local Redis with a persistent Docker volume
- **redis-http** (`hiett/serverless-redis-http`) — Upstash-compatible REST adapter

Why `redis-http` exists: the backend uses the `@upstash/redis` REST SDK (`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`). A plain Redis container does not expose that REST API, so the adapter bridges the SDK to local Redis **without changing application code**.

Network/ports:
- Frontend: `http://localhost:8080` (published)
- Backend: `http://localhost:3000` (published)
- MongoDB / Redis / Redis REST adapter: **not published to host** (internal Docker network only)

## Environment configuration

The app uses these environment variable names (no names changed):

Backend:
- `PORT` (default `3000`)
- `MONGO_URI`
- `BASE_URL` (public backend base URL used to generate short links)
- `FRONTEND_URL` (allowed CORS origin)
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

Frontend (Vite build-time variables):
- `VITE_API_BASE_URL` (required; origin or full `/api` URL)
- `VITE_SHORT_URL_BASE_URL` (optional; public backend origin for short links)

> Note: The root `.env` file is used by the app for local non-Docker runs. The Docker Compose files set container environment explicitly to avoid accidentally using real credentials during local Docker testing.

## Mode A — Local development (self-contained, recommended for testing)

Uses local MongoDB + local Redis containers. No Atlas/Upstash credentials required.

From the project root in WSL:

```bash
docker compose config
docker compose build
docker compose up -d
docker compose ps
```

Open:
- Frontend: http://localhost:8080
- Backend health: http://localhost:3000/

Stop:

```bash
docker compose down
```

Stop and remove local volumes (deletes local Mongo/Redis data):

```bash
docker compose down -v
```

## Mode B — Existing production services (MongoDB Atlas + Upstash Redis)

Runs only the `frontend` and `backend` containers. No local Mongo/Redis containers.

1. Create a local env file from the template (do **not** commit it):

```bash
cp docker.env.example docker.env
# edit docker.env and fill in your real values
```

2. Start:

```bash
docker compose --env-file docker.env -f docker-compose.external.yml config
docker compose --env-file docker.env -f docker-compose.external.yml up -d --build backend frontend
docker compose --env-file docker.env -f docker-compose.external.yml ps
```

3. Stop:

```bash
docker compose --env-file docker.env -f docker-compose.external.yml down
```

**Important:** Never commit `docker.env` or real credentials. The repository `.gitignore` ignores `.env` but does not ignore `docker.env`; keep it local and uncommitted.

## Build/start commands (quick reference)

```bash
# Validate compose file
docker compose config

# Build images
docker compose build

# Start local stack
docker compose up -d --build

# Status
docker compose ps

# Logs
docker compose logs -f backend
docker compose logs -f frontend

# Stop
docker compose down
```

## Local URLs

- Frontend (Docker/Nginx): http://localhost:8080
- Backend API: http://localhost:3000
- Backend health check: http://localhost:3000/
- Example API: http://localhost:3000/api/analytics

## Manual smoke tests (local mode)

After `docker compose up -d --build`:

```bash
# Backend health
curl -s http://localhost:3000/

# Create a short URL (local test data only)
curl -s -X POST http://localhost:3000/api/shorten \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com"}'

# List URLs
curl -s http://localhost:3000/api/urls

# Analytics
curl -s http://localhost:3000/api/analytics

# Redirect test (replace <shortCode> with the code returned by /api/shorten)
curl -i http://localhost:3000/<shortCode>
```

Frontend-to-backend communication:
- Open http://localhost:8080 in a browser.
- Create a short URL from the UI.
- Confirm the URL appears in the list and analytics update.

Redis connectivity (local mode):
- Backend logs should show a successful Redis connection on startup.
- Creating/redirecting a URL should work (redirect path uses Redis cache).

```bash
docker compose logs backend --tail=100
```

## Notes / limitations

- **Vite API URL is build-time:** `VITE_API_BASE_URL` is baked into the frontend bundle during `docker build`. To change it, rebuild the frontend image with a different build arg.
- **Upstash REST adapter:** Local mode uses `hiett/serverless-redis-http` to provide the Upstash REST interface expected by `@upstash/redis`. This is a local-dev compatibility layer; production can continue using real Upstash.
- **No app code changes:** Docker support is implemented via new files only.
- **Existing deployments untouched:** Vercel (`vercel.json`) and Render configuration are not modified.
- **CORS:** Backend CORS allows `http://localhost:5173` and the configured `FRONTEND_URL`. Docker local mode sets `FRONTEND_URL=http://localhost:8080`.
- **Data persistence:** Local MongoDB and Redis data persist in Docker volumes (`mongo_data`, `redis_data`).

## Troubleshooting

- **Docker daemon not reachable:** start Docker Desktop / WSL integration, then re-run `docker info`.
- **Port already in use:** change the host port mapping in the compose file or stop the conflicting process.
- **Backend exits/restarts:** check `docker compose logs backend`. Common causes are unreachable MongoDB/Redis or missing env vars in external mode.
- **Frontend loads but API calls fail:** confirm `VITE_API_BASE_URL` points to a backend reachable from your browser, then rebuild the frontend image.
- **CORS errors in browser:** ensure `FRONTEND_URL` matches the exact frontend origin (including port).
