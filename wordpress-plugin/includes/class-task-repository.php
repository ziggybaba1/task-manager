<?php
declare(strict_types=1);

namespace TaskFlow\Domain {
    interface TaskRepository
    {
        public function all(): array;

        public function findById(string $id): ?Task;

        public function save(Task $task): void;

        public function delete(string $id): bool;
    }
}

namespace TaskFlow\Infrastructure {
    use TaskFlow\Domain\Task;
    use TaskFlow\Domain\TaskRepository;

    final class InMemoryTaskRepository implements TaskRepository
    {
        private array $tasks = [];

        public function all(): array
        {
            return array_values($this->tasks);
        }

        public function findById(string $id): ?Task
        {
            return $this->tasks[$id] ?? null;
        }

        public function save(Task $task): void
        {
            $this->tasks[$task->id()] = $task;
        }

        public function delete(string $id): bool
        {
            if (!isset($this->tasks[$id])) {
                return false;
            }

            unset($this->tasks[$id]);

            return true;
        }
    }
}
