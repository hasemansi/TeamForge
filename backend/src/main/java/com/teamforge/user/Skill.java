package com.teamforge.user;

import jakarta.persistence.*;

@Entity
@Table(name = "skills")
public class Skill {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true, length = 60)
    private String name;

    protected Skill() {}
    public Skill(String name) { this.name = name; }
    public String getName() { return name; }
}
