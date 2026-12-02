<?php
declare(strict_types=1);

namespace TaskFlow\Application;

use DateTimeImmutable;
use DateTimeInterface;
use DateTimeZone;
use RuntimeException;
use TaskFlow\Domain\Task;
use TaskFlow\Domain\TaskRepository;
use TaskFlow\Domain\TaskStatus;

final class TaskService
{
    public function __construct(private readonly TaskRepository $repository)
    {
    }

    public function create(string $title, string $description): Task
    {
        $task = new Task(
            $this->newId(),
            $title,
            $description,
            TaskStatus::Todo,
            (new DateTimeImmutable('now', new DateTimeZone('UTC')))->format(DateTimeInterface::ATOM),
        );

        $this->repository->save($task);

        return $task;
    }

    public function list(): array
    {
        return $this->repository->all();
    }

    public function updateStatus(string $id, TaskStatus $status): Task
    {
        $task = $this->repository->findById($id);

        if ($task === null) {
            throw new RuntimeException(sprintf('Task "%s" was not found.', $id));
        }

        $task->updateStatus($status);
        $this->repository->save($task);

        return $task;
    }

    public function delete(string $id): void
    {
        if (!$this->repository->delete($id)) {
            throw new RuntimeException(sprintf('Task "%s" was not found.', $id));
        }
    }

    private function newId(): string
    {
        $bytes = random_bytes(16);
        $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40);
        $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80);

        return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($bytes), 4));
    }
}
