from __future__ import annotations

from abc import ABC, abstractmethod

from app.domain.entities import Task


class TaskRepository(ABC):
    @abstractmethod
    def add(self, task: Task) -> Task: ...

    @abstractmethod
    def get_by_id(self, task_id: str) -> Task | None: ...

    @abstractmethod
    def list_all(self) -> list[Task]: ...

    @abstractmethod
    def save(self, task: Task) -> Task: ...

    @abstractmethod
    def delete(self, task_id: str) -> bool: ...
