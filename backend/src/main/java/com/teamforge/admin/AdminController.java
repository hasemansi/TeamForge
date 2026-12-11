package com.teamforge.admin;

import com.teamforge.project.Project;
import com.teamforge.project.ProjectRepository;
import com.teamforge.user.User;
import com.teamforge.user.UserRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    record UserView(Long id, String name, String email, String role, boolean enabled,
                    String bio, String availability) {}
    record ProjectView(Long id, String title, String status, String ownerName, Long ownerId) {}
    record EnabledUpdate(boolean enabled) {}
    record DashboardView(long users, long projects, long openProjects) {}

    private final UserRepository users;
    private final ProjectRepository projects;

    public AdminController(UserRepository users, ProjectRepository projects) {
        this.users = users;
        this.projects = projects;
    }

    @GetMapping("/dashboard")
    @Transactional(readOnly = true)
    DashboardView dashboard() {
        List<Project> all = projects.findAll();
        return new DashboardView(users.count(), all.size(),
            all.stream().filter(project -> "OPEN".equals(project.getStatus())).count());
    }

    @GetMapping("/users")
    @Transactional(readOnly = true)
    List<UserView> listUsers() {
        return users.findAll().stream()
            .map(user -> new UserView(user.getId(), user.getName(), user.getEmail(),
                user.getRole().name(), user.isEnabled(), user.getBio(), user.getAvailability()))
            .toList();
    }

    @PutMapping("/users/{id}/enabled")
    @Transactional
    UserView setEnabled(@PathVariable Long id, @RequestBody EnabledUpdate update) {
        User user = users.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if (user.getRole().name().equals("ADMIN") && !update.enabled()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Admin accounts cannot be disabled");
        }
        user.setEnabled(update.enabled());
        User saved = users.save(user);
        return new UserView(saved.getId(), saved.getName(), saved.getEmail(), saved.getRole().name(),
            saved.isEnabled(), saved.getBio(), saved.getAvailability());
    }

    @DeleteMapping("/users/{id}")
    @Transactional
    void deleteUser(@PathVariable Long id) {
        User user = users.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if (user.getRole().name().equals("ADMIN")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Admin accounts cannot be deleted");
        }
        users.delete(user);
    }

    @GetMapping("/projects")
    @Transactional(readOnly = true)
    List<ProjectView> listProjects() {
        return projects.findAll().stream()
            .map(project -> new ProjectView(project.getId(), project.getTitle(), project.getStatus(),
                project.getOwner().getName(), project.getOwner().getId()))
            .toList();
    }

    @DeleteMapping("/projects/{id}")
    @Transactional
    void deleteProject(@PathVariable Long id) {
        Project project = projects.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));
        projects.delete(project);
    }
}
