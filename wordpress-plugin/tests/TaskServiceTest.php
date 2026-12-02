<?php
declare(strict_types=1);

use PHPUnit\Framework\TestCase;
use TaskFlow\Application\TaskService;
use TaskFlow\Domain\TaskStatus;
use TaskFlow\Infrastructure\InMemoryTaskRepository;

class TaskServiceTest extends TestCase
{
    private TaskService $service;

    protected function setUp(): void
    {
        $this->service = new TaskService(new InMemoryTaskRepository());
    }

    public function testCreateStoresTaskWithTodoStatus(): void
    {
        $task = $this->service->create('Write docs', 'Describe the plugin.');

        self::assertMatchesRegularExpression('/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/', $task->id());
        self::assertSame('Write docs', $task->title());
        self::assertSame('Describe the plugin.', $task->description());
        self::assertSame(TaskStatus::Todo, $task->status());
        self::assertNotFalse(DateTimeImmutable::createFromFormat(DateTimeInterface::ATOM, $task->createdAt()));
        self::assertSame([$task], $this->service->list());
    }

    public function testListReturnsAllCreatedTasks(): void
    {
        $first = $this->service->create('First', 'One');
        $second = $this->service->create('Second', 'Two');

        self::assertSame([$first, $second], $this->service->list());
    }

    public function testListReturnsEmptyArrayForNewRepository(): void
    {
        self::assertSame([], $this->service->list());
    }

    public function testUpdateStatusChangesStatusAndKeepsTask(): void
    {
        $task = $this->service->create('Review', 'Check details.');

        $updated = $this->service->updateStatus($task->id(), TaskStatus::InProgress);
        self::assertSame(TaskStatus::InProgress, $updated->status());
        self::assertSame($updated, $this->service->list()[0]);

        $this->service->updateStatus($task->id(), TaskStatus::Done);
        self::assertSame(TaskStatus::Done, $this->service->list()[0]->status());
    }

    public function testDeleteRemovesTask(): void
    {
        $task = $this->service->create('Remove me', 'Temporary.');

        $this->service->delete($task->id());

        self::assertSame([], $this->service->list());
    }

    public function testUpdateStatusThrowsForMissingTask(): void
    {
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('was not found');

        $this->service->updateStatus('missing-id', TaskStatus::Done);
    }

    public function testDeleteThrowsForMissingTask(): void
    {
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('was not found');

        $this->service->delete('missing-id');
    }
}
