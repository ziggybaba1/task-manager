<?php
declare(strict_types=1);

namespace TaskFlow\Presentation;

use RuntimeException;
use TaskFlow\Application\TaskService;
use TaskFlow\Domain\TaskStatus;
use ValueError;

final class TaskShortcode
{
    private const NONCE_ACTION = 'taskflow';

    private string $error = '';

    public function __construct(private readonly TaskService $service)
    {
    }

    public function register(): void
    {
        add_shortcode('taskflow', [$this, 'render']);
    }

    public function render(): string
    {
        $this->handleAction();

        return sprintf(
            '<div class="taskflow">%s%s%s</div>',
            $this->createForm(),
            $this->taskList(),
            $this->errorNotice(),
        );
    }

    private function handleAction(): void
    {
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST' || !isset($_POST['taskflow_action'])) {
            return;
        }

        $nonce = sanitize_text_field(wp_unslash($_POST['taskflow_nonce'] ?? ''));
        if (!wp_verify_nonce($nonce, self::NONCE_ACTION)) {
            $this->error = __('Invalid request. Please try again.', 'taskflow');
            return;
        }

        $action = sanitize_text_field(wp_unslash($_POST['taskflow_action']));
        $id = sanitize_text_field(wp_unslash($_POST['taskflow_id'] ?? ''));

        try {
            if ($action === 'create') {
                $this->service->create(
                    sanitize_text_field(wp_unslash($_POST['taskflow_title'] ?? '')),
                    sanitize_textarea_field(wp_unslash($_POST['taskflow_description'] ?? '')),
                );
            } elseif ($action === 'status') {
                $this->service->updateStatus(
                    $id,
                    TaskStatus::from(sanitize_text_field(wp_unslash($_POST['taskflow_status'] ?? ''))),
                );
            } elseif ($action === 'delete') {
                $this->service->delete($id);
            }
        } catch (RuntimeException | ValueError $exception) {
            $this->error = $exception->getMessage();
        }
    }

    private function createForm(): string
    {
        return sprintf(
            '<form method="post" class="taskflow-create">%s<input type="hidden" name="taskflow_action" value="create"><label>%s<input type="text" name="taskflow_title" required></label><label>%s<textarea name="taskflow_description"></textarea></label><button type="submit">%s</button></form>',
            $this->nonceField(),
            esc_html(__('Title', 'taskflow')),
            esc_html(__('Description', 'taskflow')),
            esc_html(__('Add task', 'taskflow')),
        );
    }

    private function taskList(): string
    {
        $tasks = $this->service->list();

        if ($tasks === []) {
            return '<p class="taskflow-empty">' . esc_html(__('No tasks yet.', 'taskflow')) . '</p>';
        }

        $items = '';
        foreach ($tasks as $task) {
            $items .= $this->taskItem($task->id(), $task->title(), $task->description(), $task->createdAt(), $task->status());
        }

        return '<ul class="taskflow-list">' . $items . '</ul>';
    }

    private function taskItem(string $id, string $title, string $description, string $createdAt, TaskStatus $status): string
    {
        $options = '';
        foreach (TaskStatus::cases() as $case) {
            $selected = $case === $status ? ' selected' : '';
            $options .= sprintf(
                '<option value="%s"%s>%s</option>',
                esc_attr($case->value),
                $selected,
                esc_html($case->value),
            );
        }

        $safeId = esc_attr($id);

        return sprintf(
            '<li class="taskflow-item"><div><strong>%s</strong><p>%s</p><small>%s</small></div><form method="post" class="taskflow-form">%s<input type="hidden" name="taskflow_action" value="status"><input type="hidden" name="taskflow_id" value="%s"><select name="taskflow_status">%s</select><button type="submit">%s</button></form><form method="post" class="taskflow-form">%s<input type="hidden" name="taskflow_action" value="delete"><input type="hidden" name="taskflow_id" value="%s"><button type="submit">%s</button></form></li>',
            esc_html($title),
            esc_html($description),
            esc_html($createdAt),
            $this->nonceField(),
            $safeId,
            $options,
            esc_html(__('Update', 'taskflow')),
            $this->nonceField(),
            $safeId,
            esc_html(__('Delete', 'taskflow')),
        );
    }

    private function nonceField(): string
    {
        return wp_nonce_field(self::NONCE_ACTION, 'taskflow_nonce', true, false);
    }

    private function errorNotice(): string
    {
        return $this->error === '' ? '' : '<p class="taskflow-error">' . esc_html($this->error) . '</p>';
    }
}
