import AddTaskForm from "@/components/AddTaskForm";
import TaskList from "@/components/TaskList";
import { getTaskRepository, listTasks } from "@/lib/tasks";

export const dynamic = "force-dynamic";

export default function Page() {
  const tasks = listTasks(getTaskRepository());
  const completed = tasks.filter((task) => task.status === "DONE").length;

  return (
    <main className="page">
      <header className="header">
        <h1>TaskFlow</h1>
        <p>
          {tasks.length} {tasks.length === 1 ? "task" : "tasks"} &middot; {completed} completed
        </p>
      </header>
      <AddTaskForm />
      <TaskList tasks={tasks} />
    </main>
  );
}
