<?php
/**
 * Plugin Name: TaskFlow
 * Description: A minimal task manager with a [taskflow] shortcode.
 * Version: 1.0.0
 * Requires PHP: 8.1
 * License: GPL-2.0-or-later
 */

declare(strict_types=1);

use TaskFlow\Application\TaskService;
use TaskFlow\Infrastructure\InMemoryTaskRepository;
use TaskFlow\Presentation\TaskShortcode;

require_once __DIR__ . '/includes/class-task-status.php';
require_once __DIR__ . '/includes/class-task.php';
require_once __DIR__ . '/includes/class-task-repository.php';
require_once __DIR__ . '/includes/class-task-service.php';
require_once __DIR__ . '/includes/class-task-shortcode.php';

$taskflow_service = new TaskService(new InMemoryTaskRepository());
$taskflow_shortcode = new TaskShortcode($taskflow_service);

$taskflow_shortcode->register();

register_activation_hook(__FILE__, static function (): void {
    add_option('taskflow_version', '1.0.0');
});

add_action('wp_enqueue_scripts', static function (): void {
    wp_enqueue_style('taskflow', plugins_url('public/css/taskflow.css', __FILE__), [], '1.0.0');
    wp_enqueue_script('taskflow', plugins_url('public/js/taskflow.js', __FILE__), [], '1.0.0', true);
});
