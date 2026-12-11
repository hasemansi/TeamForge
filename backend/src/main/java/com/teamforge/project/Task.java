package com.teamforge.project;

import com.teamforge.user.User;
import jakarta.persistence.*;

@Entity
@Table(name = "tasks")
public class Task {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assignee_id")
    private User assignee;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false, length = 15)
    private String status = "TODO";

    protected Task() {}

    public Task(Project project, User assignee, String title, String description, String status) {
        this.project = project;
        this.assignee = assignee;
        this.title = title;
        this.description = description;
        this.status = status;
    }

    public Long getId() { return id; }
    public Project getProject() { return project; }
    public User getAssignee() { return assignee; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getStatus() { return status; }
    public void setAssignee(User assignee) { this.assignee = assignee; }
    public void setTitle(String title) { this.title = title; }
    public void setDescription(String description) { this.description = description; }
    public void setStatus(String status) { this.status = status; }
}
