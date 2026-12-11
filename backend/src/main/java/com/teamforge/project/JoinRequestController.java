package com.teamforge.project;

import com.teamforge.notification.Notification;
import com.teamforge.notification.NotificationRepository;
import com.teamforge.user.Role;
import com.teamforge.user.User;
import com.teamforge.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import java.security.Principal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class JoinRequestController {
    record RequestInput(@Size(max = 500) String message) {}

    record RequestView(Long id, Long projectId, String projectTitle, Long userId,
                       String userName, String userEmail, String message, String status) {}

    record MyRequestView(Long id, Long projectId, String projectTitle, String message, String status) {}

    private final JoinRequestRepository requests;
    private final ProjectRepository projects;
    private final UserRepository users;
    private final NotificationRepository notifications;

    public JoinRequestController(JoinRequestRepository requests, ProjectRepository projects, UserRepository users,
                                 NotificationRepository notifications) {
        this.requests = requests;
        this.projects = projects;
        this.users = users;
        this.notifications = notifications;
    }

    @GetMapping("/api/join-requests/mine")
    @Transactional(readOnly = true)
    List<MyRequestView> mine(Principal principal) {
        User actor = findUser(principal);
        return requests.findByUserIdOrderByIdDesc(actor.getId()).stream()
            .map(request -> new MyRequestView(request.getId(), request.getProject().getId(),
                request.getProject().getTitle(), request.getMessage(), request.getStatus()))
            .toList();
    }

    @GetMapping("/api/projects/{projectId}/join-requests")
    @Transactional(readOnly = true)
    List<RequestView> projectRequests(Principal principal, @PathVariable Long projectId) {
        User actor = findUser(principal);
        Project project = findProject(projectId);
        requireCanReview(actor, project);
        return requests.findByProjectIdOrderByIdDesc(projectId).stream()
            .map(request -> new RequestView(request.getId(), projectId, project.getTitle(),
                request.getUser().getId(), request.getUser().getName(), request.getUser().getEmail(),
                request.getMessage(), request.getStatus()))
            .toList();
    }

    @PostMapping("/api/projects/{projectId}/join-requests")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    MyRequestView create(Principal principal, @PathVariable Long projectId,
                         @Valid @RequestBody(required = false) RequestInput input) {
        User actor = findUser(principal);
        Project project = findProject(projectId);
        if (project.getOwner().getId().equals(actor.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You own this project");
        }
        if (project.getMembers().contains(actor)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You are already a member of this project");
        }

        String rawMessage = input == null || input.message == null ? null : input.message.trim();
        final String message = rawMessage == null || rawMessage.isEmpty() ? null : rawMessage;

        JoinRequest request = requests.findByProjectIdAndUserId(projectId, actor.getId())
            .orElseGet(() -> new JoinRequest(project, actor, message));
        if ("PENDING".equals(request.getStatus())) {
            request.setMessage(message);
            JoinRequest saved = requests.save(request);
            return new MyRequestView(saved.getId(), projectId, project.getTitle(), message, "PENDING");
        }
        if ("ACCEPTED".equals(request.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Your join request was already accepted");
        }
        request.setStatus("PENDING");
        request.setMessage(message);
        JoinRequest saved = requests.save(request);
        notifications.save(new Notification(project.getOwner(), project, "JOIN_REQUEST",
            applicantName(actor) + " sent a join request to \"" + project.getTitle() + "\"."));
        return new MyRequestView(saved.getId(), projectId, project.getTitle(), message, "PENDING");
    }

    @DeleteMapping("/api/projects/{projectId}/join-requests/mine")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    void withdraw(Principal principal, @PathVariable Long projectId) {
        User actor = findUser(principal);
        JoinRequest request = requests.findByProjectIdAndUserId(projectId, actor.getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Join request not found"));
        if (!"PENDING".equals(request.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only pending join requests can be withdrawn");
        }
        requests.delete(request);
    }

    @PostMapping("/api/projects/{projectId}/join-requests/{requestId}/accept")
    @Transactional
    RequestView accept(Principal principal, @PathVariable Long projectId, @PathVariable Long requestId) {
        return decide(principal, projectId, requestId, true);
    }

    @PostMapping("/api/projects/{projectId}/join-requests/{requestId}/reject")
    @Transactional
    RequestView reject(Principal principal, @PathVariable Long projectId, @PathVariable Long requestId) {
        return decide(principal, projectId, requestId, false);
    }

    private RequestView decide(Principal principal, Long projectId, Long requestId, boolean accept) {
        User actor = findUser(principal);
        Project project = findProject(projectId);
        requireCanReview(actor, project);
        JoinRequest request = requests.findById(requestId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Join request not found"));
        if (!request.getProject().getId().equals(projectId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Join request does not belong to this project");
        }
        if (!"PENDING".equals(request.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Join request is no longer pending");
        }
        request.setStatus(accept ? "ACCEPTED" : "REJECTED");
        if (accept) project.getMembers().add(request.getUser());
        JoinRequest saved = requests.save(request);
        User applicant = saved.getUser();
        String result = accept ? "accepted" : "rejected";
        notifications.save(new Notification(applicant, project, accept ? "ACCEPTED" : "REJECTED",
            "Your join request for \"" + project.getTitle() + "\" was " + result + "."));
        return new RequestView(saved.getId(), projectId, project.getTitle(), applicant.getId(),
            applicant.getName(), applicant.getEmail(), saved.getMessage(), saved.getStatus());
    }

    private Project findProject(Long id) {
        return projects.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));
    }

    private User findUser(Principal principal) {
        return users.findByEmail(principal.getName())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private void requireCanReview(User actor, Project project) {
        if (actor.getRole() != Role.ADMIN && !project.getOwner().getId().equals(actor.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the project owner or admin can review join requests");
        }
    }

    private String applicantName(User actor) {
        String name = actor.getName();
        return name == null || name.isBlank() ? "A user" : name.trim();
    }
}
