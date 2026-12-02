import type { NewTask, Task, TaskStatus } from '../types/task'

export interface TaskApi {
  list(): Promise<Task[]>
  create(task: NewTask): Promise<Task>
  updateStatus(id: string, status: TaskStatus): Promise<Task>
  delete(id: string): Promise<void>
}

const STORAGE_KEY = 'taskflow.tasks'

const createId = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`

export class HttpTaskApi implements TaskApi {
  constructor(private readonly baseUrl: string) {}

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    })

    if (!response.ok) {
      throw new Error(`Task API request failed: ${response.status}`)
    }

    return response.status === 204 ? (undefined as T) : ((await response.json()) as T)
  }

  list(): Promise<Task[]> {
    return this.request<Task[]>('/tasks')
  }

  create(task: NewTask): Promise<Task> {
    return this.request<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(task),
    })
  }

  updateStatus(id: string, status: TaskStatus): Promise<Task> {
    return this.request<Task>(`/tasks/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
  }

  delete(id: string): Promise<void> {
    return this.request<void>(`/tasks/${id}`, { method: 'DELETE' })
  }
}

export class LocalTaskApi implements TaskApi {
  private readonly memory = new Map<string, Task[]>()

  constructor(private readonly storageKey: string = STORAGE_KEY) {}

  private read(): Task[] {
    if (typeof localStorage === 'undefined') {
      return this.memory.get(this.storageKey) ?? []
    }

    try {
      const raw = localStorage.getItem(this.storageKey)
      const parsed: unknown = raw ? JSON.parse(raw) : []
      return Array.isArray(parsed) ? (parsed as Task[]) : []
    } catch {
      return []
    }
  }

  private write(tasks: Task[]): void {
    if (typeof localStorage === 'undefined') {
      this.memory.set(this.storageKey, tasks)
      return
    }

    localStorage.setItem(this.storageKey, JSON.stringify(tasks))
  }

  async list(): Promise<Task[]> {
    return this.read()
  }

  async create(task: NewTask): Promise<Task> {
    const created: Task = {
      id: createId(),
      title: task.title,
      description: task.description,
      status: 'TODO',
      createdAt: new Date().toISOString(),
    }
    this.write([...this.read(), created])
    return created
  }

  async updateStatus(id: string, status: TaskStatus): Promise<Task> {
    const tasks = this.read()
    const index = tasks.findIndex((task) => task.id === id)
    if (index === -1) {
      throw new Error(`Task not found: ${id}`)
    }

    const updated = { ...tasks[index], status }
    this.write(tasks.map((task, position) => (position === index ? updated : task)))
    return updated
  }

  async delete(id: string): Promise<void> {
    this.write(this.read().filter((task) => task.id !== id))
  }
}
