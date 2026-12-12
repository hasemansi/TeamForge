package com.teamforge.project;

import com.teamforge.user.Role;
import com.teamforge.user.User;
import com.teamforge.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.security.Principal;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/projects/{projectId}/tasks")
public class TaskController {
    record TaskInput(@NotBlank @Size(max = 150) String title,
                     @Size(max = 1000) String description,
                     @NotNull @Size(max = 15) String status,
                     Long assigneeId,
                     LocalDate dueDate) {}
    record TaskView(Long id, String title, String description, String status,
                    Long assigneeId, String assigneeName, LocalDate dueDate) {}

    private final TaskRepository tasks;
    private final ProjectRepository projects;
    private final UserRepository users;

    public TaskController(TaskRepository tasks, ProjectRepository projects, UserRepository users) {
        this.tasks = tasks;
        this.projects = projects;
        this.users = users;
    }

    @GetMapping
    @Transactional(readOnly = true)
    List<TaskView> list(Principal principal, @PathVariable Long projectId) {
        Project project = findProject(projectId);
        requireTeamAccess(findUser(principal), project);
        return tasks.findByProjectIdOrderByIdDesc(projectId).stream().map(this::view).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    TaskView create(Principal principal, @PathVariable Long projectId, @Valid @RequestBody TaskInput input) {
        User actor = findUser(principal);
        Project project = findProject(projectId);
        requireTeamAccess(actor, project);
        String status = validateStatus(input.status());
        User assignee = resolveAssignee(project, input.assigneeId());
        Task task = tasks.save(new Task(project, assignee, input.title().trim(),
            cleanDescription(input.description()), status, input.dueDate()));
        return view(task);
    }

    @PutMapping("/{taskId}")
    @Transactional
    TaskView update(Principal principal, @PathVariable Long projectId, @PathVariable Long taskId,
                    @Valid @RequestBody TaskInput input) {
        User actor = findUser(principal);
        Project project = findProject(projectId);
        requireTeamAccess(actor, project);
        Task task = tasks.findById(taskId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));
        if (!task.getProject().getId().equals(projectId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Task does not belong to this project");
        }
        task.setTitle(input.title().trim());
        task.setDescription(cleanDescription(input.description()));
        task.setStatus(validateStatus(input.status()));
        task.setAssignee(resolveAssignee(project, input.assigneeId()));
        task.setDueDate(input.dueDate());
        return view(tasks.save(task));
    }

    @DeleteMapping("/{taskId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    void delete(Principal principal, @PathVariable Long projectId, @PathVariable Long taskId) {
        User actor = findUser(principal);
        Project project = findProject(projectId);
        requireTeamAccess(actor, project);
        Task task = tasks.findById(taskId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));
        if (!task.getProject().getId().equals(projectId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Task does not belong to this project");
        }
        tasks.delete(task);
    }

    private TaskView view(Task task) {
        User assignee = task.getAssignee();
        return new TaskView(task.getId(), task.getTitle(), task.getDescription(), task.getStatus(),
            assignee == null ? null : assignee.getId(), assignee == null ? null : assignee.getName(),
            task.getDueDate());
    }

    private User resolveAssignee(Project project, Long assigneeId) {
        if (assigneeId == null) return null;
        User assignee = users.findById(assigneeId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assignee not found"));
        if (!project.getOwner().getId().equals(assignee.getId())
            && !project.getMembers().contains(assignee)
            && assignee.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Assignee must belong to the project team");
        }
        return assignee;
    }

    private void requireTeamAccess(User actor, Project project) {
        if (actor.getRole() == Role.ADMIN
            || project.getOwner().getId().equals(actor.getId())
            || project.getMembers().contains(actor)) return;
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only project team members can manage tasks");
    }

    private String validateStatus(String status) {
        if (Set.of("TODO", "IN_PROGRESS", "DONE").contains(status)) return status;
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Status must be TODO, IN_PROGRESS, or DONE");
    }

    private String cleanDescription(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private Project findProject(Long id) {
        return projects.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));
    }

    private User findUser(Principal principal) {
        return users.findByEmail(principal.getName())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}
