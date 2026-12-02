import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TaskForm } from '../components/TaskForm'

describe('TaskForm', () => {
  it('submits trimmed fields and clears the inputs', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<TaskForm onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('Task title'), '  Write tests  ')
    await user.type(screen.getByLabelText('Task description'), '  Cover the form  ')
    await user.click(screen.getByRole('button', { name: 'Add task' }))

    expect(onSubmit).toHaveBeenCalledWith({ title: 'Write tests', description: 'Cover the form' })
    expect(screen.getByLabelText('Task title')).toHaveValue('')
    expect(screen.getByLabelText('Task description')).toHaveValue('')
  })

  it('does not submit a blank title', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<TaskForm onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('Task title'), '   ')
    await user.click(screen.getByRole('button', { name: 'Add task' }))

    expect(onSubmit).not.toHaveBeenCalled()
  })
})
