# TaskFlow — Java / Spring Boot

A small task manager REST API built with Java 17 and Spring Boot 3.3. Tasks are held in an
in-memory repository behind an interface; there is no database.

## Run

```bash
mvn spring-boot:run
mvn test
```

The API listens on `http://localhost:8080`.

## API

| Method | Path | Body | Result |
| --- | --- | --- | --- |
| POST | `/api/tasks` | `{"title": "...", "description": "..."}` | 201 + task |
| GET | `/api/tasks` | — | 200 + list of tasks |
| GET | `/api/tasks/{id}` | — | 200 + task, or 404 |
| PATCH | `/api/tasks/{id}/status` | `{"status": "TODO \| IN_PROGRESS \| DONE"}` | 200 + task, or 404 |
| DELETE | `/api/tasks/{id}` | — | 204, or 404 |

A task has `id`, `title`, `description`, `status` and `createdAt`. Invalid input returns 400.

## Architecture

- `domain` — `Task`, `TaskStatus`, the `TaskRepository` interface, `TaskNotFoundException`. No Spring dependencies.
- `application` — `TaskService` holds the use cases and depends only on `TaskRepository`.
- `infrastructure` — `InMemoryTaskRepository`, a `ConcurrentHashMap` implementation of the interface.
- `api` — controller, request/response records and the exception handler.

Spring injects `InMemoryTaskRepository` into `TaskService`, and `TaskService` into the controller,
through constructors.

## SOLID

- **Single Responsibility** — `TaskService` owns use cases, the repository owns storage, `ApiExceptionHandler` owns error mapping.
- **Open/Closed** — a new storage backend is added by implementing `TaskRepository` without editing the service.
- **Liskov Substitution** — any `TaskRepository` implementation can replace another without changing callers.
- **Interface Segregation** — `TaskRepository` exposes only the four persistence operations the service needs; request and response records define narrow API contracts.
- **Dependency Inversion** — the service depends on the `TaskRepository` abstraction, not on the in-memory implementation; Spring supplies the concrete bean.

## Testing

`mvn test` runs two suites: Mockito unit tests for `TaskService` and `@WebMvcTest` slice tests
for the controller using MockMvc. The CI job runs the same command.
