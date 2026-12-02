package com.example.taskflow.domain;

import java.time.Instant;
import java.util.UUID;

public class Task {
    private final String id;
    private final String title;
    private final String description;
    private TaskStatus status;
    private final String createdAt;

    private Task(String id, String title, String description, TaskStatus status, String createdAt) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.status = status;
        this.createdAt = createdAt;
    }

    public static Task create(String title, String description) {
        return new Task(UUID.randomUUID().toString(), title, description, TaskStatus.TODO, Instant.now().toString());
    }

    public void updateStatus(TaskStatus status) {
        this.status = status;
    }

    public String getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public TaskStatus getStatus() {
        return status;
    }

    public String getCreatedAt() {
        return createdAt;
    }
}
