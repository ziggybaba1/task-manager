import { beforeEach, describe, expect, it } from "vitest";

import {
  createInMemoryTaskRepository,
  createTask,
  deleteTask,
  getTaskRepository,
  InvalidTaskInputError,
  listTasks,
  updateTaskStatus,
  type TaskRepository,
} from "../lib/tasks";

describe("task use cases", () => {
  let repository: TaskRepository;

  beforeEach(() => {
    repository = createInMemoryTaskRepository();
  });

  it("creates a task with an id, TODO status, and ISO timestamp", () => {
    const task = createTask(repository, {
      title: "  Write report  ",
      description: " Q3 ",
    });

    expect(task.id).toMatch(/^[\da-f-]{36}$/);
    expect(task.title).toBe("Write report");
    expect(task.description).toBe("Q3");
    expect(task.status).toBe("TODO");
    expect(Number.isNaN(Date.parse(task.createdAt))).toBe(false);
    expect(listTasks(repository)).toEqual([task]);
  });

  it("rejects a blank title without storing a task", () => {
    expect(() => createTask(repository, { title: "   " })).toThrowError(
      InvalidTaskInputError,
    );
    expect(listTasks(repository)).toHaveLength(0);
  });

  it("updates the status and preserves the rest of the task", () => {
    const task = createTask(repository, { title: "Review PR" });

    const updated = updateTaskStatus(repository, task.id, "IN_PROGRESS");

    expect(updated).toEqual({ ...task, status: "IN_PROGRESS" });
    expect(listTasks(repository)[0].status).toBe("IN_PROGRESS");
  });

  it("reports a missing task and rejects an unsupported status", () => {
    const task = createTask(repository, { title: "Deploy" });

    expect(updateTaskStatus(repository, "missing", "DONE")).toBeNull();
    expect(() => updateTaskStatus(repository, task.id, "PAUSED")).toThrowError(
      InvalidTaskInputError,
    );
  });

  it("deletes a task and reports whether it existed", () => {
    const task = createTask(repository, { title: "Clean up" });

    expect(deleteTask(repository, task.id)).toBe(true);
    expect(listTasks(repository)).toHaveLength(0);
    expect(deleteTask(repository, task.id)).toBe(false);
  });
});

describe("getTaskRepository", () => {
  it("shares one repository across calls", () => {
    expect(getTaskRepository()).toBe(getTaskRepository());
  });
});
