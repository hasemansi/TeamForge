package com.teamforge.user;

import com.teamforge.project.Project;
import com.teamforge.project.ProjectRepository;
import java.security.Principal;
import java.util.List;
import java.util.Set;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api")
public class SuggestionController {
    record Suggestion(Long id, String name, String bio, String availability,
                      List<String> skills, long matchCount) {}

    private final UserRepository users;
    private final ProjectRepository projects;

    public SuggestionController(UserRepository users, ProjectRepository projects) {
        this.users = users;
        this.projects = projects;
    }

    @GetMapping("/suggestions")
    @Transactional(readOnly = true)
    List<Suggestion> suggestions(Principal principal, @RequestParam(required = false) Long projectId) {
        User current = users.findByEmail(principal.getName())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        Set<String> targetSkills;
        if (projectId != null) {
            Project project = projects.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));
            targetSkills = project.getSkills().stream().map(Skill::getName).collect(java.util.stream.Collectors.toSet());
        } else {
            targetSkills = current.getSkills().stream().map(Skill::getName).collect(java.util.stream.Collectors.toSet());
        }

        String[] targetNames = targetSkills.stream().map(String::toLowerCase).toArray(String[]::new);
        return users.findAll().stream()
            .filter(user -> !user.getId().equals(current.getId()))
            .filter(user -> user.isEnabled())
            .map(user -> {
                long matches = user.getSkills().stream()
                    .filter(skill -> java.util.Arrays.asList(targetNames).contains(skill.getName().toLowerCase()))
                    .count();
                return new Suggestion(user.getId(), user.getName(), user.getBio(), user.getAvailability(),
                    user.getSkills().stream().map(Skill::getName).sorted(String.CASE_INSENSITIVE_ORDER).toList(), matches);
            })
            .filter(suggestion -> suggestion.matchCount() > 0)
            .sorted(java.util.Comparator.comparingLong(Suggestion::matchCount).reversed()
                .thenComparing(Suggestion::name, String.CASE_INSENSITIVE_ORDER))
            .limit(20)
            .toList();
    }
}
