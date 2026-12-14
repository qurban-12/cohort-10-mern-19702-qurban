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

Configure `server/.env` using `.env.example` as the template. Set `PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `CLIENT_URL`, and `LOG_LEVEL`. The server runs at `http://localhost:5000`. Never commit the real `.env` file.

Before starting the server for the first time, create/import `server/database/schema.sql`. The base schema includes the profile and note metadata columns used by the application. If the database was already created from the original schema, apply `server/database/migrations/001_add_profile_and_note_metadata.sql` once instead of recreating or replacing existing tables. The migration preserves existing rows and must be run only once because it uses direct `ADD COLUMN` statements.

Password registration policy: passwords must contain at least 8 characters, one uppercase letter, one lowercase letter, and one number.

## API reference

All `/api/notes` routes require `Authorization: Bearer <JWT>`. Successful responses use `success: true`; validation and not-found errors use `success: false` with a JSON `message`.

| Endpoint | Method | Authentication | Body | Success response |
|---|---|---|---|---|
| `/api/auth/register` | POST | No | `name`, `email`, `password` | `201`, JWT and public user |
| `/api/auth/login` | POST | No | `email`, `password` | `200`, JWT and public user |
| `/api/auth/profile` | GET | Yes | None | `200`, public user |
| `/api/auth/profile` | PUT | Yes | `name`, `email`, `role`, `bio`, `avatar` | `200`, updated public user |
| `/api/notes` | GET | Yes | Optional `category`, `search` query values | `200`, user notes |
| `/api/notes` | POST | Yes | `title`, `content`, `category`, `isFavorite` | `201`, created note |
| `/api/notes/:id` | PUT | Yes | `title`, `content`, `category`, `isFavorite` | `200`, updated note |
| `/api/notes/:id/favorite` | PATCH | Yes | None | `200`, updated note |
| `/api/notes/:id/trash` | PATCH | Yes | None | `200`, trashed note |
| `/api/notes/:id/restore` | PATCH | Yes | None | `200`, restored note |
| `/api/notes/:id` | DELETE | Yes | None | `200`, deletion message |
| `/api/notes/trash` | DELETE | Yes | None | `200`, trash deletion message |

Unknown `/api/...` routes return `404` with `{ "success": false, "message": "API endpoint not found" }`. Invalid authentication returns `401`; missing or invalid note ownership commonly returns `404`.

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

Authentication uses JWT tokens. Browser storage contains the token only, never passwords or account records.

## Manual verification

1. Register a new account.
2. Log in and confirm the dashboard appears.
3. Create, edit, favorite, soft-delete, restore, and permanently delete notes.
4. Search and filter notes.
5. Update the profile and log out.
6. Log in as another account and confirm only that account's notes are visible.

## Submission evidence

Keep the GitHub repository link, screenshots of signup/login/dashboard/editor/profile, SonarQube quality gate, and a screenshot of the MySQL tables for submission documentation.
