import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TaskList } from '../components/TaskList'
import type { Task } from '../types/task'

const tasks: Task[] = [
  {
    id: '1',
    title: 'Design review',
    description: 'Agree states',
    status: 'TODO',
    createdAt: '2026-01-01T09:00:00.000Z',
  },
  {
    id: '2',
    title: 'Ship build',
    description: '',
    status: 'IN_PROGRESS',
    createdAt: '2026-01-02T09:00:00.000Z',
  },
]

describe('TaskList', () => {
  it('renders one item per task', () => {
    render(<TaskList tasks={tasks} onStatusChange={vi.fn()} onDelete={vi.fn()} />)

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('Design review')).toBeInTheDocument()
  })

  it('reports status changes and deletions', async () => {
    const user = userEvent.setup()
    const onStatusChange = vi.fn()
    const onDelete = vi.fn()
    render(<TaskList tasks={tasks} onStatusChange={onStatusChange} onDelete={onDelete} />)

    await user.click(screen.getByRole('button', { name: 'Start' }))
    expect(onStatusChange).toHaveBeenCalledWith('1', 'IN_PROGRESS')

    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0])
    expect(onDelete).toHaveBeenCalledWith('1')
  })

  it('shows an empty state', () => {
    render(<TaskList tasks={[]} onStatusChange={vi.fn()} onDelete={vi.fn()} />)

    expect(screen.getByText(/No tasks yet/)).toBeInTheDocument()
  })
})
