# API

NestJS app that serves the invoices.

## Running the API

From the repo root, the first time:

```bash
npm install
npm run setup
```

`setup` copies `.env.example` to `.env`, starts Postgres in Docker on port 5433, runs the migrations and seeds the database. After that:

```bash
npm run start:dev -w server
```

The API listens on http://localhost:3000. (`npm run dev` at the root starts this and the client together.)

Demo users with the password `password123`:

- `demo@example.com` has 34 invoices
- `john@example.com` has 8
- `jane@example.com` has 8

### Running it without Docker

Point `DATABASE_URL` in `server/.env` at your own Postgres and run `npm run setup -- --no-docker`.

### WSL

If you run this in WSL, turn on Docker Desktop's WSL integration for your distro. Without it, `docker` in WSL is the Windows binary, the port is only published on the Windows side, and Prisma fails with `P1001: Can't reach database server`. `.env.example` uses `127.0.0.1` rather than `localhost` for the same reason: Node sometimes tries IPv6 first and the forwarding doesn't carry it.

## Environment

| Variable | Default in `.env.example` | |
| --- | --- | --- |
| `DATABASE_URL` | `postgresql://postgres:postgres@127.0.0.1:5433/invoices` | |
| `JWT_SECRET` | a dev-only value | must be at least 16 characters |
| `JWT_EXPIRES_IN` | `1d` | |
| `PORT` | `3000` | |
| `CORS_ORIGIN` | `http://localhost:5173` | comma-separated if you need more than one |

The app checks these with Zod at startup and refuses to boot if one is missing or wrong, instead of failing later on the first request that needs it.

## Endpoints

Everything except login and register needs an `Authorization: Bearer <token>` header.

```
POST /auth/login       { email, password }        -> { accessToken, user }
POST /auth/register    { name, email, password }  -> { accessToken, user }
GET  /auth/me                                     -> the logged-in user
GET  /invoices                                    -> { data, meta }
GET  /invoices/:id                                -> one invoice
```

`GET /invoices` takes these query parameters, all optional:

- `page` (default 1) and `limit` (default 10, max 100)
- `paid=true` or `paid=false`
- `search`: matches the vendor name, case-insensitive
- `sort`: `dueDate` (default), `amount` or `createdAt`
- `order`: `desc` (default) or `asc`

```bash
TOKEN=$(curl -s -X POST localhost:3000/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"demo@example.com","password":"password123"}' \
  | node -pe 'JSON.parse(require("fs").readFileSync(0)).accessToken')

curl -s "localhost:3000/invoices?page=2&sort=amount&order=asc" -H "Authorization: Bearer $TOKEN"
```

A list response looks like:

```json
{
  "data": [
    {
      "id": 12,
      "vendorName": "Vendor12",
      "description": "Vendor12 description",
      "amount": "2004.07",
      "dueDate": "2027-01-30T00:00:00.000Z",
      "paid": false,
      "createdAt": "2026-12-31T00:00:00.000Z"
    }
  ],
  "meta": { "page": 1, "limit": 10, "total": 34, "totalPages": 4 }
}
```

`amount` is a string on purpose. It's a `decimal(12,2)` column, and turning it into a JS number would risk losing cents.

## Errors

Every error comes back in the same shape:

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Invalid pagination parameters",
  "errors": [{ "field": "limit", "message": "Too big: expected number to be <=100" }],
  "path": "/invoices?limit=500",
  "timestamp": "2026-12-02T09:00:00.000Z"
}
```

`errors` is only there for validation problems. The statuses you'll see:

- 400: bad body or query string, or a non-numeric id
- 401: no token, a bad or expired token, or wrong login details
- 404: the invoice doesn't exist, or it belongs to someone else
- 409: registering an email that's already taken
- 500: anything unexpected. It gets logged with the stack trace, but the response only says "Something went wrong".

## How it's put together

```
prisma/
  schema.prisma       users and invoices tables
  migrations/
  seed.ts
src/
  main.ts             bootstrap, CORS
  app.module.ts       wires the modules, middleware and the exception filter
  config/env.ts       env validation
  prisma/             PrismaService (one shared client)
  common/             pagination + logging middleware, exception filter, Zod pipe
  auth/               login/register, JWT strategy, the global guard
  invoices/           controller, service, query DTO
```

Some choices worth knowing about:

- The JWT guard is registered globally, so every route is private unless it's marked `@Public()`. Forgetting a decorator gets you a 401, not an open endpoint.
- Every invoice query filters on the user id from the token. Asking for someone else's invoice returns 404, the same as one that doesn't exist, so you can't probe for ids.
- Login returns the same error for an unknown email and a wrong password, and it runs a bcrypt compare either way, so response times don't give away which emails are registered.
- Register doesn't check for an existing email first. It inserts and lets the unique index reject duplicates, which avoids a race between two sign-ups with the same address.
- Pagination is middleware: it validates `page`/`limit` once and the controller picks the result up with `@Pagination()`. Logging is middleware too and prints method, URL, status and time for each request.
- Columns are snake_case in the database (as the spec names them) and camelCase in code, via Prisma's `@map`.
- The seed is deterministic, so the ids and data are the same every time you run it. Due dates are relative to today, so there's always a mix of paid, open and overdue.

## Database

```
users                       invoices
-----                       --------
id        serial PK         id           serial PK
email     text unique       vendor_name  text
password  text (bcrypt)     amount       decimal(12,2)
name      text              due_date     date
                            description  text null
                            paid         boolean default false
                            user_id      int FK -> users.id (cascade)
                            created_at, updated_at
```

Useful commands, from `server/`:

```bash
npx prisma migrate dev --name <name>   # after changing schema.prisma
npx prisma generate                    # rebuild the typed client
npx prisma db seed                     # reset the demo data
npx prisma studio                      # browse the data
```

## Tests

```bash
npm test -w server
```

24 Vitest unit tests: login and register, invoice scoping, search, sorting and pagination, the pagination middleware, and the exception filter. They use a fake Prisma object, so they don't need the database.

## Not done yet

- Rate limiting on `/auth/login` and `/auth/register`
- Refresh tokens. Right now there's one access token that lasts a day.
- Swagger docs
- Integration tests against a real database
