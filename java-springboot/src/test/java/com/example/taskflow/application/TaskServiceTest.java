package com.example.taskflow.application;

import com.example.taskflow.domain.Task;
import com.example.taskflow.domain.TaskNotFoundException;
import com.example.taskflow.domain.TaskRepository;
import com.example.taskflow.domain.TaskStatus;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TaskServiceTest {
    @Mock
    private TaskRepository repository;

    @InjectMocks
    private TaskService service;

    @Test
    void createSavesTaskWithTodoStatus() {
        when(repository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Task created = service.create("Write tests", "Cover the service layer");

        ArgumentCaptor<Task> captor = ArgumentCaptor.forClass(Task.class);
        verify(repository).save(captor.capture());
        assertThat(captor.getValue()).isSameAs(created);
        assertThat(created.getTitle()).isEqualTo("Write tests");
        assertThat(created.getDescription()).isEqualTo("Cover the service layer");
        assertThat(created.getStatus()).isEqualTo(TaskStatus.TODO);
        assertThat(created.getId()).isNotBlank();
        assertThat(created.getCreatedAt()).isNotBlank();
    }

    @Test
    void findAllReturnsAllTasks() {
        Task first = Task.create("First", "One");
        Task second = Task.create("Second", "Two");
        when(repository.findAll()).thenReturn(List.of(first, second));

        assertThat(service.findAll()).containsExactly(first, second);
    }

    @Test
    void findByIdReturnsTask() {
        Task task = Task.create("Found", "Description");
        when(repository.findById(task.getId())).thenReturn(Optional.of(task));

        assertThat(service.findById(task.getId())).isSameAs(task);
    }

    @Test
    void findByIdThrowsWhenMissing() {
        when(repository.findById("missing")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.findById("missing"))
                .isInstanceOf(TaskNotFoundException.class)
                .hasMessageContaining("missing");
    }

    @Test
    void updateStatusPersistsNewStatus() {
        Task task = Task.create("Title", "Description");
        when(repository.findById(task.getId())).thenReturn(Optional.of(task));
        when(repository.save(task)).thenReturn(task);

        Task updated = service.updateStatus(task.getId(), TaskStatus.DONE);

        assertThat(updated.getStatus()).isEqualTo(TaskStatus.DONE);
        verify(repository).save(task);
    }

    @Test
    void updateStatusThrowsWhenMissing() {
        when(repository.findById("missing")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.updateStatus("missing", TaskStatus.DONE))
                .isInstanceOf(TaskNotFoundException.class);
        verify(repository, never()).save(any(Task.class));
    }

    @Test
    void deleteRemovesTask() {
        Task task = Task.create("Title", "Description");
        when(repository.findById(task.getId())).thenReturn(Optional.of(task));

        service.delete(task.getId());

        verify(repository).deleteById(task.getId());
    }

    @Test
    void deleteThrowsWhenMissing() {
        when(repository.findById("missing")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.delete("missing"))
                .isInstanceOf(TaskNotFoundException.class);
        verify(repository, never()).deleteById(anyString());
    }
}
