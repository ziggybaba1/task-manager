from __future__ import annotations

from datetime import datetime

import pytest

from app.application.use_cases import (
    CreateTask,
    DeleteTask,
    GetTask,
    ListTasks,
    UpdateTaskStatus,
)
from app.domain.entities import TaskNotFoundError, TaskStatus
from app.infrastructure.in_memory_repository import InMemoryTaskRepository


@pytest.fixture
def repository() -> InMemoryTaskRepository:
    return InMemoryTaskRepository()


def test_create_task(repository: InMemoryTaskRepository) -> None:
    task = CreateTask(repository).execute(title="Write docs", description="API docs")

    assert task.title == "Write docs"
    assert task.description == "API docs"
    assert task.status is TaskStatus.TODO
    assert datetime.fromisoformat(task.created_at)
    assert repository.get_by_id(task.id) == task


def test_list_tasks(repository: InMemoryTaskRepository) -> None:
    create = CreateTask(repository)
    first = create.execute(title="First", description="")
    second = create.execute(title="Second", description="")

    assert ListTasks(repository).execute() == [first, second]


def test_get_task(repository: InMemoryTaskRepository) -> None:
    created = CreateTask(repository).execute(title="Find me", description="")

    assert GetTask(repository).execute(created.id) == created


def test_get_missing_task(repository: InMemoryTaskRepository) -> None:
    with pytest.raises(TaskNotFoundError):
        GetTask(repository).execute("missing")


def test_update_task_status(repository: InMemoryTaskRepository) -> None:
    created = CreateTask(repository).execute(title="Move along", description="")
    updated = UpdateTaskStatus(repository).execute(created.id, TaskStatus.IN_PROGRESS)

    assert updated.status is TaskStatus.IN_PROGRESS
    assert updated.title == created.title
    assert repository.get_by_id(created.id) == updated


def test_update_missing_task(repository: InMemoryTaskRepository) -> None:
    with pytest.raises(TaskNotFoundError):
        UpdateTaskStatus(repository).execute("missing", TaskStatus.DONE)


def test_delete_task(repository: InMemoryTaskRepository) -> None:
    created = CreateTask(repository).execute(title="Remove me", description="")
    DeleteTask(repository).execute(created.id)

    assert repository.get_by_id(created.id) is None
    assert ListTasks(repository).execute() == []


def test_delete_missing_task(repository: InMemoryTaskRepository) -> None:
    with pytest.raises(TaskNotFoundError):
        DeleteTask(repository).execute("missing")
