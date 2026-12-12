package com.teamforge.project;

import com.teamforge.user.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {
    record ProjectUpdate(
        @NotBlank @Size(max = 150) String title,
        @Size(max = 2000) String description,
        @NotNull @Size(max = 30) List<@NotBlank @Size(max = 60) String> requiredSkills
    ) {}

    record ProjectView(Long id, String title, String description, String status,
                       Long ownerId, String ownerName, List<String> requiredSkills) {
        static ProjectView of(Project project) {
            List<String> skills = project.getSkills().stream()
                .map(Skill::getName)
                .sorted(String.CASE_INSENSITIVE_ORDER)
                .toList();
            return new ProjectView(project.getId(), project.getTitle(), project.getDescription(),
                project.getStatus(), project.getOwner().getId(), project.getOwner().getName(), skills);
        }
    }

    record TeamMemberView(Long id, String name, String email, boolean owner) {}

    private final ProjectRepository projects;
    private final UserRepository users;
    private final SkillRepository skills;

    public ProjectController(ProjectRepository projects, UserRepository users, SkillRepository skills) {
        this.projects = projects;
        this.users = users;
        this.skills = skills;
    }

    @GetMapping
    @Transactional(readOnly = true)
    List<ProjectView> search(@RequestParam(required = false) String q) {
        String query = q == null || q.isBlank() ? null : q.trim();
        return projects.search(query).stream().map(ProjectView::of).toList();
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    ProjectView get(@PathVariable Long id) {
        return ProjectView.of(findProject(id));
    }

    @GetMapping("/{id}/members")
    @Transactional(readOnly = true)
    List<TeamMemberView> members(@PathVariable Long id) {
        Project project = findProject(id);
        List<TeamMemberView> members = new ArrayList<>();
        members.add(new TeamMemberView(project.getOwner().getId(), project.getOwner().getName(),
            project.getOwner().getEmail(), true));
        project.getMembers().stream()
            .filter(member -> !member.getId().equals(project.getOwner().getId()))
            .sorted(Comparator.comparing(User::getName, String.CASE_INSENSITIVE_ORDER))
            .forEach(member -> members.add(new TeamMemberView(member.getId(), member.getName(),
                member.getEmail(), false)));
        return members;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    ProjectView create(Principal principal, @Valid @RequestBody ProjectUpdate update) {
        User actor = findUser(principal);
        requireProjectOwner(actor);
        Project project = projects.save(new Project(cleanTitle(update.title()), clean(update.description()),
            actor, resolveSkills(update.requiredSkills())));
        return ProjectView.of(project);
    }

    @PutMapping("/{id}")
    @Transactional
    ProjectView update(Principal principal, @PathVariable Long id, @Valid @RequestBody ProjectUpdate update) {
        User actor = findUser(principal);
        Project project = findProject(id);
        requireCanManage(actor, project);
        project.update(cleanTitle(update.title()), clean(update.description()), resolveSkills(update.requiredSkills()));
        return ProjectView.of(project);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    void delete(Principal principal, @PathVariable Long id) {
        User actor = findUser(principal);
        Project project = findProject(id);
        requireCanManage(actor, project);
        projects.delete(project);
    }

    private Project findProject(Long id) {
        return projects.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));
    }

    private User findUser(Principal principal) {
        return users.findByEmail(principal.getName())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private void requireProjectOwner(User actor) {
        if (actor.getRole() != Role.OWNER && actor.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only project owners can create projects");
        }
    }

    private void requireCanManage(User actor, Project project) {
        if (actor.getRole() != Role.ADMIN && !project.getOwner().getId().equals(actor.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot manage this project");
        }
    }

    private Set<Skill> resolveSkills(List<String> values) {
        Map<String, Skill> selected = new LinkedHashMap<>();
        for (String value : values) {
            String name = value.trim();
            String key = name.toLowerCase(Locale.ROOT);
            selected.computeIfAbsent(key, ignored -> skills.findByNameIgnoreCase(name)
                .orElseGet(() -> skills.save(new Skill(name))));
        }
        return new LinkedHashSet<>(selected.values());
    }

    private String cleanTitle(String value) { return value.trim(); }

    private String clean(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
