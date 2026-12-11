package com.teamforge.project;

import com.teamforge.user.Skill;
import com.teamforge.user.User;
import jakarta.persistence.*;
import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name = "projects")
public class Project {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(length = 2000)
    private String description;

    @Column(nullable = false, length = 20)
    private String status = "OPEN";

    @ManyToMany
    @JoinTable(name = "project_skills",
        joinColumns = @JoinColumn(name = "project_id"),
        inverseJoinColumns = @JoinColumn(name = "skill_id"))
    private Set<Skill> skills = new LinkedHashSet<>();

    @ManyToMany
    @JoinTable(name = "project_members",
        joinColumns = @JoinColumn(name = "project_id"),
        inverseJoinColumns = @JoinColumn(name = "user_id"))
    private Set<User> members = new LinkedHashSet<>();

    protected Project() {}

    public Project(String title, String description, User owner, Set<Skill> skills) {
        this.title = title;
        this.description = description;
        this.owner = owner;
        this.skills.addAll(skills);
    }

    public Long getId() { return id; }
    public User getOwner() { return owner; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getStatus() { return status; }
    public Set<Skill> getSkills() { return skills; }
    public Set<User> getMembers() { return members; }

    public void update(String title, String description, Set<Skill> skills) {
        this.title = title;
        this.description = description;
        this.skills.clear();
        this.skills.addAll(skills);
    }
}
