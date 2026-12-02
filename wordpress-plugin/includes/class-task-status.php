<?php
declare(strict_types=1);

namespace TaskFlow\Domain;

enum TaskStatus: string
{
    case Todo = 'TODO';
    case InProgress = 'IN_PROGRESS';
    case Done = 'DONE';
}
