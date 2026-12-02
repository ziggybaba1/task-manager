from __future__ import annotations

from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient

from app.api.routes import get_repository
from app.infrastructure.in_memory_repository import InMemoryTaskRepository
from app.main import create_app


@pytest.fixture
def client() -> Iterator[TestClient]:
    app = create_app()
    repository = InMemoryTaskRepository()
    app.dependency_overrides[get_repository] = lambda: repository
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def test_health(client: TestClient) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_create_and_list_tasks(client: TestClient) -> None:
    created = client.post(
        "/api/tasks", json={"title": "First", "description": "Details"}
    )

    assert created.status_code == 201
    assert created.json()["status"] == "TODO"

    listed = client.get("/api/tasks")

    assert listed.status_code == 200
    assert [task["title"] for task in listed.json()] == ["First"]


def test_get_task(client: TestClient) -> None:
    created = client.post("/api/tasks", json={"title": "Find me"}).json()
    response = client.get(f"/api/tasks/{created['id']}")

    assert response.status_code == 200
    assert response.json() == created


def test_get_missing_task(client: TestClient) -> None:
    assert client.get("/api/tasks/missing").status_code == 404


def test_update_task_status(client: TestClient) -> None:
    created = client.post("/api/tasks", json={"title": "Move me"}).json()
    task_id = created["id"]

    response = client.patch(f"/api/tasks/{task_id}", json={"status": "DONE"})

    assert response.status_code == 200
    assert response.json()["status"] == "DONE"
    assert client.get(f"/api/tasks/{task_id}").json()["status"] == "DONE"


def test_update_missing_task(client: TestClient) -> None:
    response = client.patch("/api/tasks/missing", json={"status": "DONE"})

    assert response.status_code == 404


def test_delete_task(client: TestClient) -> None:
    created = client.post("/api/tasks", json={"title": "Delete me"}).json()
    task_id = created["id"]

    assert client.delete(f"/api/tasks/{task_id}").status_code == 204
    assert client.get(f"/api/tasks/{task_id}").status_code == 404


def test_delete_missing_task(client: TestClient) -> None:
    assert client.delete("/api/tasks/missing").status_code == 404


def test_create_task_validates_title(client: TestClient) -> None:
    assert client.post("/api/tasks", json={"title": ""}).status_code == 422
