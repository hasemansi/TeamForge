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
@RequestMapping("/api/projects/{projectId}/milestones")
public class MilestoneController {
    record MilestoneInput(@NotBlank @Size(max = 150) String title,
                          @Size(max = 1000) String description,
                          @NotNull LocalDate dueDate,
                          @NotBlank @Size(max = 15) String status) {}
    record MilestoneView(Long id, String title, String description, LocalDate dueDate, String status) {}

    private final MilestoneRepository milestones;
    private final ProjectRepository projects;
    private final UserRepository users;

    public MilestoneController(MilestoneRepository milestones, ProjectRepository projects,
                               UserRepository users) {
        this.milestones = milestones;
        this.projects = projects;
        this.users = users;
    }

    @GetMapping
    @Transactional(readOnly = true)
    List<MilestoneView> list(Principal principal, @PathVariable Long projectId) {
        User actor = findUser(principal);
        Project project = findProject(projectId);
        requireTeamAccess(actor, project);
        return milestones.findByProjectIdOrderByDueDateAscIdAsc(projectId).stream()
            .map(this::view).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    MilestoneView create(Principal principal, @PathVariable Long projectId,
                         @Valid @RequestBody MilestoneInput input) {
        User actor = findUser(principal);
        Project project = findProject(projectId);
        requireTeamAccess(actor, project);
        Milestone milestone = milestones.save(new Milestone(project, input.title().trim(),
            clean(input.description()), input.dueDate()));
        milestone.setStatus(validateStatus(input.status()));
        return view(milestone);
    }

    @PutMapping("/{milestoneId}")
    @Transactional
    MilestoneView update(Principal principal, @PathVariable Long projectId,
                         @PathVariable Long milestoneId, @Valid @RequestBody MilestoneInput input) {
        User actor = findUser(principal);
        Project project = findProject(projectId);
        requireTeamAccess(actor, project);
        Milestone milestone = milestones.findById(milestoneId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Milestone not found"));
        if (!milestone.getProject().getId().equals(projectId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Milestone does not belong to this project");
        }
        milestone.setTitle(input.title().trim());
        milestone.setDescription(clean(input.description()));
        milestone.setDueDate(input.dueDate());
        milestone.setStatus(validateStatus(input.status()));
        return view(milestones.save(milestone));
    }

    @DeleteMapping("/{milestoneId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    void delete(Principal principal, @PathVariable Long projectId, @PathVariable Long milestoneId) {
        User actor = findUser(principal);
        Project project = findProject(projectId);
        requireTeamAccess(actor, project);
        Milestone milestone = milestones.findById(milestoneId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Milestone not found"));
        if (!milestone.getProject().getId().equals(projectId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Milestone does not belong to this project");
        }
        milestones.delete(milestone);
    }

    private MilestoneView view(Milestone milestone) {
        return new MilestoneView(milestone.getId(), milestone.getTitle(), milestone.getDescription(),
            milestone.getDueDate(), milestone.getStatus());
    }

    private String validateStatus(String status) {
        if (Set.of("OPEN", "DONE").contains(status)) return status;
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Status must be OPEN or DONE");
    }

    private String clean(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private void requireTeamAccess(User actor, Project project) {
        if (actor.getRole() == Role.ADMIN
            || project.getOwner().getId().equals(actor.getId())
            || project.getMembers().contains(actor)) return;
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only project team members can manage milestones");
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
