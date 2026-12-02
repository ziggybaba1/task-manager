import { TaskForm } from './components/TaskForm'
import { TaskList } from './components/TaskList'
import { useTasks } from './hooks/useTasks'
import { taskApi } from './services'

export default function App() {
  const { tasks, loading, error, createTask, updateStatus, deleteTask } = useTasks(taskApi)

  return (
    <main className="app">
      <header className="app__header">
        <h1>TaskFlow</h1>
        <p>A small task manager with a swappable data layer.</p>
      </header>
      <TaskForm onSubmit={createTask} />
      {error && (
        <p className="app__error" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <p className="empty-state">Loading tasks...</p>
      ) : (
        <TaskList tasks={tasks} onStatusChange={updateStatus} onDelete={deleteTask} />
      )}
    </main>
  )
}
