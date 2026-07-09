# Canary backend (Node.js + PostgreSQL)

## What this adds

- Express API on `http://localhost:4000`
- PostgreSQL via `docker-compose.yml`
- Prisma ORM (schema in `prisma/schema.prisma`)

## Prereqs

- Node.js (LTS) installed so `node`/`npm` work in PowerShell
- Docker Desktop (recommended) for local Postgres

## Setup

Copy env:

1. Copy `.env.example` to `.env`
2. Adjust `FRONTEND_ORIGIN` if your Next dev server is not on `http://localhost:3000`

Start Postgres:

```bash
docker compose up -d
```

Install deps:

```bash
npm install
```

Create DB tables + generate Prisma client:

```bash
npm run prisma:migrate
```

Run the backend:

```bash
npm run dev
```

## API endpoints

- `GET /api/health`
- `GET /api/dashboard` (existing demo data)
- `GET /api/tokens`
- `POST /api/tokens` body: `{ "name": "...", "kind": "..." }`
- `GET /api/tokens/:id`
- `DELETE /api/tokens/:id`
- `GET /api/alerts`
- `POST /api/alerts`

