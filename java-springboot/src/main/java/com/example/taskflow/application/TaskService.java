package com.example.taskflow.application;

import com.example.taskflow.domain.Task;
import com.example.taskflow.domain.TaskNotFoundException;
import com.example.taskflow.domain.TaskRepository;
import com.example.taskflow.domain.TaskStatus;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TaskService {
    private final TaskRepository repository;

    public TaskService(TaskRepository repository) {
        this.repository = repository;
    }

    public Task create(String title, String description) {
        return repository.save(Task.create(title, description));
    }

    public List<Task> findAll() {
        return repository.findAll();
    }

    public Task findById(String id) {
        return repository.findById(id).orElseThrow(() -> new TaskNotFoundException(id));
    }

    public Task updateStatus(String id, TaskStatus status) {
        Task task = findById(id);
        task.updateStatus(status);
        return repository.save(task);
    }

    public void delete(String id) {
        findById(id);
        repository.deleteById(id);
    }
}
