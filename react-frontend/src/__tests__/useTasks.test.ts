import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useTasks } from '../hooks/useTasks'
import type { TaskApi } from '../services'
import type { Task } from '../types/task'

const task: Task = {
  id: '1',
  title: 'Plan',
  description: '',
  status: 'TODO',
  createdAt: '2026-01-01T09:00:00.000Z',
}

const created: Task = { ...task, id: '2' }

const makeApi = (overrides: Partial<TaskApi> = {}): TaskApi => ({
  list: vi.fn().mockResolvedValue([task]),
  create: vi.fn().mockResolvedValue(created),
  updateStatus: vi.fn().mockResolvedValue({ ...task, status: 'IN_PROGRESS' }),
  delete: vi.fn().mockResolvedValue(undefined),
  ...overrides,
})

describe('useTasks', () => {
  it('loads tasks from the injected api', async () => {
    const api = makeApi()
    const { result } = renderHook(() => useTasks(api))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.tasks).toEqual([task])
    expect(api.list).toHaveBeenCalledOnce()
  })

  it('creates, updates and deletes through the api', async () => {
    const api = makeApi()
    const { result } = renderHook(() => useTasks(api))
    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(async () => {
      await result.current.createTask({ title: 'Plan', description: '' })
    })
    expect(result.current.tasks).toHaveLength(2)

    await act(async () => {
      await result.current.updateStatus('1', 'IN_PROGRESS')
    })
    expect(result.current.tasks[0]?.status).toBe('IN_PROGRESS')

    await act(async () => {
      await result.current.deleteTask('1')
    })
    expect(result.current.tasks).toEqual([created])
  })

  it('surfaces api failures', async () => {
    const api = makeApi({ list: vi.fn().mockRejectedValue(new Error('offline')) })
    const { result } = renderHook(() => useTasks(api))

    await waitFor(() => expect(result.current.error).toBe('offline'))
    expect(result.current.loading).toBe(false)
  })
})
