package com.teamforge.user;

import jakarta.persistence.*;
import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name = "users")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private String email;
    private String passwordHash;
    @Enumerated(EnumType.STRING) @Column(columnDefinition = "varchar(10)")
    private Role role;
    @Column(length = 500)
    private String bio;
    @Column(length = 50)
    private String availability;
    @ManyToMany
    @JoinTable(name = "user_skills",
        joinColumns = @JoinColumn(name = "user_id"),
        inverseJoinColumns = @JoinColumn(name = "skill_id"))
    private Set<Skill> skills = new LinkedHashSet<>();
    private boolean enabled = true;
    private int tokenVersion;

    protected User() {}
    public User(String name, String email, String passwordHash, Role role) {
        this.name = name; this.email = email; this.passwordHash = passwordHash; this.role = role;
    }
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPasswordHash() { return passwordHash; }
    public Role getRole() { return role; }
    public String getBio() { return bio; }
    public String getAvailability() { return availability; }
    public Set<Skill> getSkills() { return skills; }
    public boolean isEnabled() { return enabled; }
    public int getTokenVersion() { return tokenVersion; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }
    public void revokeTokens() { tokenVersion++; }
    public void updateProfile(String name, String bio, String availability, Set<Skill> skills) {
        this.name = name;
        this.bio = bio;
        this.availability = availability;
        this.skills.clear();
        this.skills.addAll(skills);
    }
}
