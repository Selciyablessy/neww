package com.alumni.backend.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "users")
@Data
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(unique = true, nullable = false)
    private String email;

    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    private String batch;

    @Column(nullable = false)
    private String status = "Pending";

    private String rejectionReason;

    public enum Role {
        Faculty, Alumni, Student, Admin
    }
}
