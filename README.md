# cohort-10-mern-19702-qurban

Cohort 10 — MERN (Node.js + React) Notes App assignment for Qurban Ali.

## Prerequisites

- Node.js 22+
- MySQL 8+
- npm

## Database setup

Create/import the MySQL schema:

```sql
source server/database/schema.sql
```

For an existing database, apply:

```sql
source server/database/migrations/001_add_profile_and_note_metadata.sql
```

The schema creates `users` and `notes` tables with profile fields and note category/favorite/trash metadata.

## Server

```powershell
cd server
copy .env.example .env
npm install
npm run dev
```

Configure `server/.env` with `PORT`, `DB_PASSWORD`, and `JWT_SECRET`. The server runs at `http://localhost:5000`.

## Client

```powershell
cd client
npm install
npm run dev
```

The Vite development server proxies `/api` requests to `http://localhost:5000`.

## Tests

```powershell
cd server
npm test
npm run test:coverage

cd ../client
npm test -- --runInBand
npm run test:coverage
npm run lint
npm run build
```

Authentication uses JWT tokens. Browser storage contains the token, not passwords or user account records.
