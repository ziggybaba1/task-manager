from __future__ import annotations

from dataclasses import replace
from datetime import UTC, datetime
from uuid import uuid4

from app.domain.entities import Task, TaskNotFoundError, TaskStatus
from app.domain.repositories import TaskRepository


class CreateTask:
    def __init__(self, repository: TaskRepository) -> None:
        self._repository = repository

    def execute(self, *, title: str, description: str) -> Task:
        task = Task(
            id=str(uuid4()),
            title=title,
            description=description,
            status=TaskStatus.TODO,
            created_at=datetime.now(UTC).isoformat(),
        )
        return self._repository.add(task)


class ListTasks:
    def __init__(self, repository: TaskRepository) -> None:
        self._repository = repository

    def execute(self) -> list[Task]:
        return self._repository.list_all()


class GetTask:
    def __init__(self, repository: TaskRepository) -> None:
        self._repository = repository

    def execute(self, task_id: str) -> Task:
        task = self._repository.get_by_id(task_id)
        if task is None:
            raise TaskNotFoundError(task_id)
        return task


class UpdateTaskStatus:
    def __init__(self, repository: TaskRepository) -> None:
        self._repository = repository

    def execute(self, task_id: str, status: TaskStatus) -> Task:
        task = self._repository.get_by_id(task_id)
        if task is None:
            raise TaskNotFoundError(task_id)
        return self._repository.save(replace(task, status=status))


class DeleteTask:
    def __init__(self, repository: TaskRepository) -> None:
        self._repository = repository

    def execute(self, task_id: str) -> None:
        if not self._repository.delete(task_id):
            raise TaskNotFoundError(task_id)
