# TaskFlow

A minimal WordPress task manager plugin. A task has a UUID, title, description, status (`TODO`, `IN_PROGRESS`, or `DONE`), and an ISO-8601 creation time. Tasks are stored in memory for the current request.

## Installation

Copy this directory to `wp-content/plugins/taskflow/` and activate TaskFlow in the WordPress admin. PHP 8.1 or newer is required.

## Usage

Add the `[taskflow]` shortcode to a page or post:

```
[taskflow]
```

It renders a create form and a list with status and delete actions.

## Development

From `wordpress-plugin/`:

```
composer install
composer lint
composer test
```

## Architecture

- Domain — `includes/class-task-status.php`, `includes/class-task.php`, and the `TaskRepository` interface in `includes/class-task-repository.php`. No WordPress calls.
- Application — `includes/class-task-service.php` holds create, list, update-status, and delete use cases plus ID generation. No WordPress calls.
- Infrastructure — `InMemoryTaskRepository` in `includes/class-task-repository.php` implements the repository interface.
- Presentation — `includes/class-task-shortcode.php` renders the shortcode and handles form submissions; `public/` holds CSS and JS.
- Bootstrap — `taskflow.php` wires dependencies and registers hooks; `uninstall.php` removes plugin options.

## SOLID

- Single responsibility — `Task` holds state, `TaskService` coordinates use cases, `TaskShortcode` handles HTTP and HTML.
- Open/closed — another repository implementation can be introduced without changing `TaskService`.
- Liskov substitution — any `TaskRepository` implementation can replace `InMemoryTaskRepository` in `TaskService`.
- Interface segregation — `TaskRepository` exposes only the four operations the service uses.
- Dependency inversion — `TaskService` depends on the `TaskRepository` interface; the bootstrap selects the implementation.
