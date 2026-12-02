import { useCallback, useEffect, useState } from 'react'
import type { TaskApi } from '../services'
import type { NewTask, Task, TaskStatus } from '../types/task'

export function useTasks(api: TaskApi) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      setLoading(true)
      setTasks(await api.list())
      setError(null)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load tasks')
    } finally {
      setLoading(false)
    }
  }, [api])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const createTask = useCallback(
    async (task: NewTask) => {
      const created = await api.create(task)
      setTasks((current) => [...current, created])
      return created
    },
    [api],
  )

  const updateStatus = useCallback(
    async (id: string, status: TaskStatus) => {
      const updated = await api.updateStatus(id, status)
      setTasks((current) => current.map((task) => (task.id === id ? updated : task)))
      return updated
    },
    [api],
  )

  const deleteTask = useCallback(
    async (id: string) => {
      await api.delete(id)
      setTasks((current) => current.filter((task) => task.id !== id))
    },
    [api],
  )

  return { tasks, loading, error, refresh, createTask, updateStatus, deleteTask }
}
