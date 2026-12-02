<?php
declare(strict_types=1);

namespace TaskFlow\Domain;

final class Task
{
    public function __construct(
        private readonly string $id,
        private readonly string $title,
        private readonly string $description,
        private TaskStatus $status,
        private readonly string $createdAt,
    ) {
    }

    public function id(): string
    {
        return $this->id;
    }

    public function title(): string
    {
        return $this->title;
    }

    public function description(): string
    {
        return $this->description;
    }

    public function status(): TaskStatus
    {
        return $this->status;
    }

    public function createdAt(): string
    {
        return $this->createdAt;
    }

    public function updateStatus(TaskStatus $status): void
    {
        $this->status = $status;
    }
}
