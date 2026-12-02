import { randomUUID } from "node:crypto";

import type { CreateTaskInput, Task, TaskStatus } from "./types";

export interface TaskRepository {
  list(): Task[];
  create(task: Task): Task;
  updateStatus(id: string, status: TaskStatus): Task | null;
  delete(id: string): boolean;
}

export class InvalidTaskInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidTaskInputError";
  }
}

const statuses: TaskStatus[] = ["TODO", "IN_PROGRESS", "DONE"];

export function isTaskStatus(value: unknown): value is TaskStatus {
  return statuses.includes(value as TaskStatus);
}

export function createInMemoryTaskRepository(): TaskRepository {
  const tasks = new Map<string, Task>();

  return {
    list() {
      return Array.from(tasks.values());
    },
    create(task) {
      tasks.set(task.id, task);
      return task;
    },
    updateStatus(id, status) {
      const task = tasks.get(id);
      if (!task) return null;
      const updated = { ...task, status };
      tasks.set(id, updated);
      return updated;
    },
    delete(id) {
      return tasks.delete(id);
    },
  };
}

const globalStore = globalThis as typeof globalThis & {
  taskRepository?: TaskRepository;
};

export function getTaskRepository(): TaskRepository {
  globalStore.taskRepository ??= createInMemoryTaskRepository();
  return globalStore.taskRepository;
}

export function listTasks(repository: TaskRepository): Task[] {
  return repository.list();
}

export function createTask(repository: TaskRepository, input: CreateTaskInput): Task {
  const title = typeof input?.title === "string" ? input.title.trim() : "";
  if (!title) throw new InvalidTaskInputError("Title is required");

  const description =
    typeof input.description === "string" ? input.description.trim() : "";

  return repository.create({
    id: randomUUID(),
    title,
    description,
    status: "TODO",
    createdAt: new Date().toISOString(),
  });
}

export function updateTaskStatus(
  repository: TaskRepository,
  id: string,
  status: unknown,
): Task | null {
  if (!isTaskStatus(status)) throw new InvalidTaskInputError("Invalid status");
  return repository.updateStatus(id, status);
}

export function deleteTask(repository: TaskRepository, id: string): boolean {
  return repository.delete(id);
}
