"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function AddTaskForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      });
      if (!response.ok) throw new Error("Request failed");

      setTitle("");
      setDescription("");
      router.refresh();
    } catch {
      setError("Could not create the task.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <input
        aria-label="Title"
        placeholder="Task title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        required
      />
      <input
        aria-label="Description"
        placeholder="Description (optional)"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
      <button type="submit" disabled={busy}>
        Add task
      </button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}
