from __future__ import annotations

from pydantic import BaseModel, ConfigDict, Field

from app.domain.entities import TaskStatus


class CreateTaskRequest(BaseModel):
    title: str = Field(min_length=1)
    description: str = ""


class UpdateTaskRequest(BaseModel):
    status: TaskStatus


class TaskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    description: str
    status: TaskStatus
    created_at: str
