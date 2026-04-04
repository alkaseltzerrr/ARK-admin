# ARK Admin Dashboard

Admin operations UI for ARK backend endpoints.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a local env file from `.env.example`:

```bash
cp .env.example .env
```

3. Start the app:

```bash
npm run dev
```

## Environment

- `VITE_API_BASE_URL`
  - Backend API root. Supports values with or without `/api` suffix.
  - Example: `http://localhost:3000/api`

## Endpoint Coverage

The admin website exercises all current backend routes:

- `GET /health`
- `POST /api/auth/login`
- `POST /api/auth/register` (probe, expected `403`)
- `GET /api/papers`
- `GET /api/papers/:id`
- `POST /api/papers`
- `PUT /api/papers/:id`
- `DELETE /api/papers/:id`
- `POST /api/papers/:id/thumbnail`
- `POST /api/papers/:id/images`
- `DELETE /api/papers/:id/images`
- `PUT /api/papers/:id/images/order`
- `GET /api/mobile/papers/bootstrap`
- `GET /api/mobile/papers/changes`
- `GET /api/mobile/sync/meta`

## Sync Operations

The Mobile Sync module supports:

1. Bootstrap page fetch with `limit` and optional `cursor`.
2. Full bootstrap run across all pages (`hasMore` loop).
3. Incremental changes with `since` and `limit`.
4. Full incremental run across all changes pages.
5. Sync meta fetch to pull latest server cursor.
6. Sync Health panel for runtime metrics, page totals, upsert/remove counts, and recent run history.

Use these flows to validate offline-first mobile ingestion before shipping mobile builds.
