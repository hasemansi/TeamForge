package com.teamforge.project;

import com.teamforge.user.User;
import jakarta.persistence.*;

@Entity
@Table(name = "join_requests")
public class JoinRequest {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 10)
    private String status = "PENDING";

    @Column(length = 500)
    private String message;

    protected JoinRequest() {}

    public JoinRequest(Project project, User user, String message) {
        this.project = project;
        this.user = user;
        this.message = message;
    }

    public Long getId() { return id; }
    public Project getProject() { return project; }
    public User getUser() { return user; }
    public String getStatus() { return status; }
    public String getMessage() { return message; }

    public void setStatus(String status) { this.status = status; }
    public void setMessage(String message) { this.message = message; }
}
