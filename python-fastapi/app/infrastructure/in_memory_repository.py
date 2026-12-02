from __future__ import annotations

from app.domain.entities import Task
from app.domain.repositories import TaskRepository


class InMemoryTaskRepository(TaskRepository):
    def __init__(self) -> None:
        self._tasks: dict[str, Task] = {}

    def add(self, task: Task) -> Task:
        self._tasks[task.id] = task
        return task

    def get_by_id(self, task_id: str) -> Task | None:
        return self._tasks.get(task_id)

    def list_all(self) -> list[Task]:
        return list(self._tasks.values())

    def save(self, task: Task) -> Task:
        self._tasks[task.id] = task
        return task

    def delete(self, task_id: str) -> bool:
        return self._tasks.pop(task_id, None) is not None
