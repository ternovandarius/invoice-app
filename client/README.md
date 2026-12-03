# Client

Client app.

## Running it

The API has to be running and the database seeded (see `server/README.md`). Then, from the repo root:

```bash
npm run dev -w client
```

or `npm run dev` to start the API and the client together. Open http://localhost:5173 and log in as `demo@example.com` / `password123`, or click "Use" on the login page.

In development, Vite proxies `/api/*` to the API on port 3000 and strips the `/api` prefix, so the browser only ever talks to one origin and CORS doesn't come into it. Set `API_URL` to proxy somewhere else. For a deployed build, set `VITE_API_URL` to the API's address.

## Pages

- `/login`
- `/register` creates an account. New accounts start with no invoices.
- `/invoices` is the table: sidebar and top bar based on the mockup, search by payee, All / Open / Paid filter, sortable Date, Due Date and Amount columns, row checkboxes, and pagination. Clicking a row (or Enter on a focused row) opens the invoice in a modal.

Any other URL goes to `/invoices`, which sends you to `/login` if you aren't signed in.

## Where state lives

Redux holds what the user is doing: the session (token and user, saved to localStorage), the light/dark theme, and the invoices screen's page, filter, search, sort and which invoice is open.

React Query holds what the server returned: the list and the invoice details, with caching, loading and error states, and retries.

I kept API data out of Redux on purpose. Having it in both places would mean two caches of the same thing to keep in sync. The two meet in one spot: the list reads its parameters from Redux and passes them to `useInvoices()`, and React Query fetches whenever they change.

The search box, the table and the modal never pass props to each other. A row click dispatches `invoiceOpened(id)`, and the modal reads that id from the store and fetches the invoice.

## Errors

Every failed request goes through one Axios response interceptor and comes out as an `ApiError` with a readable message:

- no connection: "Can't reach the server..."
- no answer within 10 seconds: "The server took too long to respond..."
- 5xx: a generic "Something went wrong on our side" (the real error stays on the server)
- 4xx: the API's own message, plus field errors where there are any

Field errors from the API, such as "This email is already registered", show up under the matching input, the same way the client-side Zod errors do.

A 401 logs you out and clears the query cache, so the next person to log in doesn't see stale data. Network errors and 5xx responses are retried twice; 4xx aren't, since retrying won't change the answer. The list and the modal both have their own error state with a "Try again" button.

## Layout

```
src/
  main.tsx              Redux, React Query and router providers
  App.tsx               routes and the RequireAuth wrapper
  index.css             Tailwind import and the colour theme
  store/                auth, theme and invoices slices
  lib/                  Axios instance, ApiError, React Query client, formatting
  api/                  API calls and their React Query hooks
  components/           layout, user menu, theme toggle, icons, Button, TextField, ErrorState
  features/auth/        login and register pages, Zod schemas
  features/invoices/    list, table, pagination, search, modal
e2e/                    Playwright tests
```

## Notes

- TanStack Table instead of MUI or Shadcn. It's headless, so it works with plain Tailwind and doesn't bring its own styling system. Paging and sorting happen on the server (`manualPagination`, `manualSorting`), because sorting the 10 rows on screen would be wrong.
- The modal is a native `<dialog>`. It gives you the backdrop, Escape to close and focus trapping without a library.
- The forms use `useState` and `schema.safeParse()` rather than a form library. For two small forms that's easier to follow.
- Search waits until you stop typing for 300 ms before it sends a request.
- Dates are formatted in UTC. Due dates are plain dates, and formatting them in local time would show the day before for anyone west of Greenwich.
- The colours are in `src/index.css` under `@theme`, taken from the mockup.
- The mockup also has Home, Bills, Expenses and Reports in the menu, plus notification and settings icons. None of those are part of this exercise, so I left them out.
- The moon icon in the top bar (and in the corner of the login page) switches dark mode. The choice is saved in localStorage; until you pick one, it follows your system setting. It works by putting a `dark` class on `<html>`, which Tailwind's `dark:` styles key off.
- The mockup leaves the amount blank on some rows. That looked like placeholder data, so every row shows its amount.

## Tests

Playwright, four tests: logging in shows the invoice table, clicking a row opens the right invoice in the modal, search filters by payee, and visiting `/invoices` while logged out sends you to `/login`.

```bash
npm run test:e2e:install -w client
npm run test:e2e
```

Playwright starts the API and the client itself, or uses them if `npm run dev` is already running. The database needs to be seeded.