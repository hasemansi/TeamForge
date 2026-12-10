package com.teamforge.profile;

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
@RequestMapping("/api/profile")
public class ProfileController {
    record ProfileUpdate(
        @NotBlank @Size(max = 100) String name,
        @Size(max = 500) String bio,
        @Size(max = 50) String availability,
        @NotNull @Size(max = 30) List<@NotBlank @Size(max = 60) String> skills
    ) {}
    record ProfileView(Long id, String name, String email, Role role, String bio, String availability, List<String> skills) {
        static ProfileView of(User user) {
            List<String> skillNames = user.getSkills().stream()
                .map(Skill::getName)
                .sorted(String.CASE_INSENSITIVE_ORDER)
                .toList();
            return new ProfileView(user.getId(), user.getName(), user.getEmail(), user.getRole(),
                user.getBio(), user.getAvailability(), skillNames);
        }
    }

    private final UserRepository users;
    private final SkillRepository skills;

    public ProfileController(UserRepository users, SkillRepository skills) {
        this.users = users;
        this.skills = skills;
    }

    @GetMapping
    @Transactional(readOnly = true)
    ProfileView getProfile(Principal principal) {
        return ProfileView.of(findUser(principal));
    }

    @PutMapping
    @Transactional
    ProfileView updateProfile(Principal principal, @Valid @RequestBody ProfileUpdate update) {
        User user = findUser(principal);
        Map<String, Skill> selectedSkills = new LinkedHashMap<>();
        for (String value : update.skills()) {
            String name = value.trim();
            String key = name.toLowerCase(Locale.ROOT);
            if (!name.isEmpty() && !selectedSkills.containsKey(key)) {
                Skill skill = skills.findByNameIgnoreCase(name)
                    .orElseGet(() -> skills.save(new Skill(name)));
                selectedSkills.put(key, skill);
            }
        }
        user.updateProfile(update.name().trim(), clean(update.bio()), clean(update.availability()),
            new LinkedHashSet<>(selectedSkills.values()));
        return ProfileView.of(user);
    }

    private User findUser(Principal principal) {
        return users.findByEmail(principal.getName())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private String clean(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
