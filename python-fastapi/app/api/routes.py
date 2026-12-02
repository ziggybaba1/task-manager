from __future__ import annotations

from fastapi import APIRouter, Depends, status

from app.api.schemas import CreateTaskRequest, TaskResponse, UpdateTaskRequest
from app.application.use_cases import (
    CreateTask,
    DeleteTask,
    GetTask,
    ListTasks,
    UpdateTaskStatus,
)
from app.domain.entities import Task
from app.domain.repositories import TaskRepository
from app.infrastructure.in_memory_repository import InMemoryTaskRepository

router = APIRouter(prefix="/api/tasks", tags=["tasks"])

_repository = InMemoryTaskRepository()


def get_repository() -> TaskRepository:
    return _repository


@router.get("", response_model=list[TaskResponse])
def list_tasks(
    repository: TaskRepository = Depends(get_repository),
) -> list[Task]:
    return ListTasks(repository).execute()


@router.post("", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(
    payload: CreateTaskRequest,
    repository: TaskRepository = Depends(get_repository),
) -> Task:
    return CreateTask(repository).execute(
        title=payload.title, description=payload.description
    )


@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: str,
    repository: TaskRepository = Depends(get_repository),
) -> Task:
    return GetTask(repository).execute(task_id)


@router.patch("/{task_id}", response_model=TaskResponse)
def update_task_status(
    task_id: str,
    payload: UpdateTaskRequest,
    repository: TaskRepository = Depends(get_repository),
) -> Task:
    return UpdateTaskStatus(repository).execute(task_id, payload.status)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: str,
    repository: TaskRepository = Depends(get_repository),
) -> None:
    DeleteTask(repository).execute(task_id)
