import { NextResponse } from "next/server";

import {
  deleteTask,
  getTaskRepository,
  InvalidTaskInputError,
  updateTaskStatus,
} from "@/lib/tasks";

interface RouteContext {
  params: { id: string };
}

export async function PATCH(request: Request, { params }: RouteContext) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const status =
    typeof body === "object" && body !== null
      ? (body as { status?: unknown }).status
      : undefined;

  try {
    const task = updateTaskStatus(getTaskRepository(), params.id, status);
    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }
    return NextResponse.json(task);
  } catch (error) {
    if (error instanceof InvalidTaskInputError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  if (!deleteTask(getTaskRepository(), params.id)) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
