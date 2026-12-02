import { NextResponse } from "next/server";

import {
  createTask,
  getTaskRepository,
  InvalidTaskInputError,
  listTasks,
} from "@/lib/tasks";
import type { CreateTaskInput } from "@/lib/types";

export async function GET() {
  return NextResponse.json(listTasks(getTaskRepository()));
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Expected a JSON object" }, { status: 400 });
  }

  try {
    const task = createTask(getTaskRepository(), body as CreateTaskInput);
    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    if (error instanceof InvalidTaskInputError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
}
