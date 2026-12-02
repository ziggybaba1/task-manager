# TaskFlow

Created by Adejugbagbe Oluwaseyi.

Five standalone implementations of the same task manager, each in a different language
or framework. The domain is deliberately small so the code stays focused on architecture,
dependency injection, testing, and CI. Each project has its own README with setup and
design notes.

## Projects

| Project | Stack | Architecture | Tests |
| --- | --- | --- | --- |
| [Python + FastAPI](./python-fastapi/README.md) | Python 3.12, FastAPI, Pydantic | Clean architecture: domain → application → infrastructure → API | 17 pytest tests, 99% coverage |
| [Java + Spring Boot](./java-springboot/README.md) | Java 17, Spring Boot 3, Maven | Layered architecture, interface-driven service, constructor injection | 17 JUnit / Mockito / MockMvc tests |
| [React + TypeScript](./react-frontend/README.md) | React 18, TypeScript, Vite, Storybook | Components + custom hook + injected `TaskApi` service | 8 Vitest / Testing Library tests |
| [Next.js](./nextjs-app/README.md) | Next.js 14 App Router, TypeScript | Server component dashboard + Route Handlers + repository | 6 Vitest tests |
| [WordPress plugin](./wordpress-plugin/README.md) | PHP 8.2, WordPress plugin API | Pure PHP core + shortcode presentation layer | 7 PHPUnit tests |

## Domain model

Every project uses the same model:

```text
Task
  id           string (UUID)
  title        string
  description  string
  status       TODO | IN_PROGRESS | DONE
  createdAt    ISO-8601 datetime
```

Operations: create, list, get by id, update status, delete.

Storage is an in-memory repository behind an interface. No database is required, so each
project runs after a single install command. Business logic sees only the interface; the
concrete implementation is chosen at the composition root (FastAPI `Depends`, Spring bean,
React composition root, etc.).

## Design notes

Framework code stays out of the domain layer in all five projects, and callers depend on
abstractions rather than concrete implementations:

- **Single responsibility** — use cases, services, and components each have one job.
- **Open/closed** — a new repository implementation can be added without editing callers.
- **Liskov substitution** — implementations are interchangeable behind their interfaces.
- **Interface segregation** — interfaces expose only what callers actually use.
- **Dependency inversion** — high-level code depends on interfaces; frameworks wire concrete implementations.

Each project README maps these to concrete files.

## Running locally

Commands run from inside the project folder.

| Project | Install | Run | Test |
| --- | --- | --- | --- |
| Python | `pip install -e ".[dev]"` | `uvicorn app.main:app --reload` | `pytest` |
| Java | — | `mvn spring-boot:run` | `mvn test` |
| React | `npm install` | `npm run dev` | `npm test -- --run` |
| Next.js | `npm install` | `npm run dev` | `npm test -- --run` |
| WordPress | `composer install` | activate in WordPress | `composer test` |

Python runs at `http://localhost:8000` with docs at `/docs`, Java at `http://localhost:8080`,
React at `http://localhost:5173` (with `npm run storybook` for component review), and Next.js
at `http://localhost:3000`.

## CI

Path-scoped GitHub Actions workflows in [`.github/workflows`](./.github/workflows) run on
push and pull requests:

- `python-ci.yml` — Ruff lint + format check + pytest with coverage
- `java-ci.yml` — `mvn test`
- `react-ci.yml` — ESLint + Vitest + production build
- `nextjs-ci.yml` — ESLint + Vitest + production build
- `wordpress-ci.yml` — PHP syntax check + PHPUnit

## Repository layout

```text
.github/workflows/   CI pipelines
python-fastapi/      Python backend
java-springboot/     Java backend
react-frontend/      React UI + Storybook
nextjs-app/          Next.js full-stack app
wordpress-plugin/    WordPress plugin
```
