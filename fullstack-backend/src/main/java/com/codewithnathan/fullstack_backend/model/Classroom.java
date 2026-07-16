package com.codewithnathan.fullstack_backend.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;

//classroom model
@Entity
public class Classroom {
    @Id
    private Long id;
    private String name;
    private int grade; // e.g., 1, 2, 3...

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public int getGrade() {return grade;}
    public void setGrade(int grade) {this.grade = grade;}
}
