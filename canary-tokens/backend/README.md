# Backend (Node.js + PostgreSQL)

## Prereqs

- Node.js (LTS) so `node`/`npm` work in PowerShell
- Docker Desktop (recommended) for local Postgres

## Setup (Windows / PowerShell)

From the `backend/` folder:

1) Copy env:

- Copy `.env.example` to `.env`

2) Start Postgres:

```bash
docker compose up -d
```

3) Install deps:

```bash
npm install
```

4) Create tables + generate Prisma client:

```bash
npm run prisma:migrate
```

5) Run backend:

```bash
npm run dev
```

## Endpoints

- `GET /api/health`
- `GET /api/tokens`
- `POST /api/tokens` body: `{ "name": "...", "kind": "..." }`
- `GET /api/tokens/:id`
- `DELETE /api/tokens/:id`
- `GET /api/alerts`
- `POST /api/alerts`

