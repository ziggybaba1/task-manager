package com.example.taskflow.api;

import com.example.taskflow.domain.TaskStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateStatusRequest(@NotNull TaskStatus status) {
}
