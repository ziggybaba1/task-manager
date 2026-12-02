"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import type { Task, TaskStatus } from "@/lib/types";

const options: { value: TaskStatus; label: string }[] = [
  { value: "TODO", label: "To do" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "DONE", label: "Done" },
];

export default function TaskItem({ task }: { task: Task }) {
  const router = useRouter();
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function changeStatus(nextStatus: TaskStatus) {
    const previous = status;
    setStatus(nextStatus);
    setError(null);
    setBusy(true);

    try {
      const response = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!response.ok) throw new Error("Request failed");
      router.refresh();
    } catch {
      setStatus(previous);
      setError("Could not update this task.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setError(null);
    setBusy(true);

    try {
      const response = await fetch(`/api/tasks/${task.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Request failed");
      router.refresh();
    } catch {
      setError("Could not delete this task.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="item">
      <div>
        <h2>{task.title}</h2>
        {task.description && <p>{task.description}</p>}
        <time dateTime={task.createdAt}>{task.createdAt.slice(0, 10)}</time>
        {error && <p className="error">{error}</p>}
      </div>
      <div className="controls">
        <select
          aria-label={`Status for ${task.title}`}
          value={status}
          disabled={busy}
          onChange={(event) => changeStatus(event.target.value as TaskStatus)}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <button type="button" onClick={remove} disabled={busy}>
          Delete
        </button>
      </div>
    </article>
  );
}
