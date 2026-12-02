package com.example.taskflow.api;

import com.example.taskflow.domain.Task;
import com.example.taskflow.domain.TaskStatus;

public record TaskResponse(
        String id,
        String title,
        String description,
        TaskStatus status,
        String createdAt
) {
    public static TaskResponse from(Task task) {
        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getStatus(),
                task.getCreatedAt()
        );
    }
}
