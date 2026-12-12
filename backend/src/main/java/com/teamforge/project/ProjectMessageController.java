package com.teamforge.project;

import com.teamforge.user.Role;
import com.teamforge.user.User;
import com.teamforge.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/projects/{projectId}/messages")
public class ProjectMessageController {
    record MessageInput(@NotBlank @Size(max = 2000) String content) {}
    record MessageView(Long id, Long senderId, String senderName, String content, LocalDateTime createdAt) {}

    private final ProjectMessageRepository messages;
    private final ProjectRepository projects;
    private final UserRepository users;

    public ProjectMessageController(ProjectMessageRepository messages, ProjectRepository projects,
                                    UserRepository users) {
        this.messages = messages;
        this.projects = projects;
        this.users = users;
    }

    @GetMapping
    @Transactional(readOnly = true)
    List<MessageView> list(Principal principal, @PathVariable Long projectId) {
        User actor = findUser(principal);
        Project project = findProject(projectId);
        requireTeamAccess(actor, project);
        return messages.findByProjectIdOrderByCreatedAtAscIdAsc(projectId).stream()
            .map(message -> new MessageView(message.getId(), message.getSender().getId(),
                message.getSender().getName(), message.getContent(), message.getCreatedAt()))
            .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    MessageView create(Principal principal, @PathVariable Long projectId,
                       @Valid @RequestBody MessageInput input) {
        User actor = findUser(principal);
        Project project = findProject(projectId);
        requireTeamAccess(actor, project);
        ProjectMessage message = messages.save(new ProjectMessage(project, actor, input.content().trim()));
        return new MessageView(message.getId(), actor.getId(), actor.getName(),
            message.getContent(), message.getCreatedAt());
    }

    private void requireTeamAccess(User actor, Project project) {
        if (actor.getRole() == Role.ADMIN
            || project.getOwner().getId().equals(actor.getId())
            || project.getMembers().contains(actor)) return;
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only project team members can use project chat");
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
