import type { Task, TaskStatus } from '../types/task'
import { Button } from './Button'

const NEXT_STATUS: Record<TaskStatus, TaskStatus | null> = {
  TODO: 'IN_PROGRESS',
  IN_PROGRESS: 'DONE',
  DONE: null,
}

interface TaskItemProps {
  task: Task
  onStatusChange: (id: string, status: TaskStatus) => void
  onDelete: (id: string) => void
}

export function TaskItem({ task, onStatusChange, onDelete }: TaskItemProps) {
  const next = NEXT_STATUS[task.status]

  return (
    <li className={`task-item task-item--${task.status.toLowerCase()}`}>
      <div className="task-item__body">
        <span className="task-item__title">{task.title}</span>
        {task.description && <span className="task-item__description">{task.description}</span>}
        <span className="task-item__status">{task.status.replace('_', ' ')}</span>
      </div>
      <div className="task-item__actions">
        {next && (
          <Button variant="secondary" onClick={() => onStatusChange(task.id, next)}>
            {next === 'DONE' ? 'Complete' : 'Start'}
          </Button>
        )}
        <Button variant="danger" onClick={() => onDelete(task.id)}>
          Delete
        </Button>
      </div>
    </li>
  )
}
