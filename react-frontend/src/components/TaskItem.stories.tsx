import type { Meta, StoryObj } from '@storybook/react'
import type { Task } from '../types/task'
import { TaskItem } from './TaskItem'

const task: Task = {
  id: '1',
  title: 'Write component specs',
  description: 'Agree props and states with design',
  status: 'TODO',
  createdAt: '2026-01-01T09:00:00.000Z',
}

const meta = {
  title: 'Components/TaskItem',
  component: TaskItem,
  args: {
    task,
    onStatusChange: () => {},
    onDelete: () => {},
  },
} satisfies Meta<typeof TaskItem>

export default meta
type Story = StoryObj<typeof meta>

export const Todo: Story = {}
export const InProgress: Story = { args: { task: { ...task, status: 'IN_PROGRESS' } } }
export const Done: Story = { args: { task: { ...task, status: 'DONE' } } }
