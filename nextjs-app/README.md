# TaskFlow (Next.js)

A small full-stack task manager built with the Next.js App Router. Tasks are held in an in-memory repository; the browser reads and mutates them only through Route Handlers.

## Run

```
npm install
npm run dev
npm test
npm run build
```

`npm run dev` starts the app at http://localhost:3000. Tests run in watch mode; use `npm test -- --run` for a single pass.

## Architecture

- `app/page.tsx` is a server component that reads tasks directly from the use-case layer and renders the dashboard. It is dynamic so data is read per request.
- `app/api/tasks/route.ts` handles `GET` (list) and `POST` (create).
- `app/api/tasks/[id]/route.ts` handles `PATCH` (status) and `DELETE`.
- `components/` holds the presentational list and the two client forms that call the Route Handlers and refresh the server view.
- `lib/types.ts` defines the domain; `lib/tasks.ts` defines the repository interface, its in-memory implementation, the `globalThis`-backed provider, and the use-case functions.
- `tests/` covers the repository and use cases with Vitest.

A task has `id`, `title`, `description`, `status` (`TODO`, `IN_PROGRESS`, `DONE`), and `createdAt` (ISO string). Data is process-local and resets when the server restarts.

## SOLID

- **SRP**: storage, use cases, HTTP translation, and rendering each live in separate modules.
- **OCP**: new storage backends can be added without changing use cases or handlers.
- **LSP**: any implementation of `TaskRepository` can be substituted for the in-memory one.
- **ISP**: the repository interface exposes only the four operations the app uses.
- **DIP**: use cases accept the repository interface; `getTaskRepository()` supplies the concrete instance on the server.
