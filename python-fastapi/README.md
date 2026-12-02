# TaskFlow — Python / FastAPI

A task manager API built with FastAPI and Pydantic. It uses clean (hexagonal)
architecture: business logic depends only on a repository interface, never on
FastAPI or on the in-memory storage implementation.

## Run

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
uvicorn app.main:app --reload
```

The API runs at `http://localhost:8000`, with interactive docs at `/docs`.
Docker: `docker build -t taskflow . && docker run -p 8000:8000 taskflow`.

Endpoints:

| Method | Path | Action |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `POST` | `/api/tasks` | Create a task |
| `GET` | `/api/tasks` | List all tasks |
| `GET` | `/api/tasks/{id}` | Get one task |
| `PATCH` | `/api/tasks/{id}` | Update status |
| `DELETE` | `/api/tasks/{id}` | Delete a task |

## Architecture

- `app/domain` — `Task` entity, `TaskStatus`, `TaskNotFoundError`, and the
  `TaskRepository` abstraction. No framework imports.
- `app/application` — one use case class per operation. Depends only on the
  repository interface.
- `app/infrastructure` — dict-backed `InMemoryTaskRepository` implementation.
- `app/api` — Pydantic request/response schemas and FastAPI routes; wires
  dependencies and translates domain errors to HTTP responses.
- `app/main.py` — application factory, CORS middleware, health endpoint.

## SOLID

- **Single Responsibility** — each use case handles one operation; routes handle
  only HTTP concerns.
- **Open/Closed** — new storage backends are added as new `TaskRepository`
  implementations without changing use cases.
- **Liskov Substitution** — any `TaskRepository` implementation can replace
  another without changing callers.
- **Interface Segregation** — `TaskRepository` exposes only the five operations
  the application needs.
- **Dependency Inversion** — use cases depend on the `TaskRepository` abstraction;
  FastAPI injects the concrete repository through `Depends`.

## Test

```bash
pytest --cov=app --cov-report=term-missing
ruff check .
ruff format --check .
```
