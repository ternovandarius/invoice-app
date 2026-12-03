# Invoice Project

- `server/` is the [API](server/README.md).
- `client/` is the [web app](client/README.md).

## Getting it running

You need Node 22 or newer and Docker Desktop running. On WSL, turn on Docker Desktop's WSL integration for your distro.

```bash
npm install
npm run setup
npm run dev
```

`setup` creates `server/.env`, starts Postgres in Docker, runs the migrations and loads the demo data. `dev` starts the API on port 3000 and the web app on port 5173.

Open http://localhost:5173 and log in with:

| Email | Password | |
| --- | --- | --- |
| `demo@example.com` | `password123` | 34 invoices |
| `john@example.com` | `password123` | 8 invoices |
| `jane@example.com` | `password123` | 8 invoices |

## Scripts

Run these from the repo root.

| | |
| --- | --- |
| `npm run dev` | API and web app together |
| `npm test` | server unit tests |
| `npm run test:e2e` | Playwright tests (run `npm run test:e2e:install -w client` once first) |
| `npm run build` | build both |
| `npm run db:seed` | reset the demo data |
| `npm run db:reset` | throw away the database and set it up again |
| `npm run db:down` | stop the Postgres container |
