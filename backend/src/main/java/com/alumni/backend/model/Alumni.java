package com.alumni.backend.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "alumni")
@Data
public class Alumni {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(unique = true, nullable = false)
    private String email;

    private String password;

    private String phone;

    private String batch;

    private String department;

    private String role = "Alumni";

    private String jobTitle;

    private String about;

    private String linkedin;

    @Column(nullable = false)
    private String status = "Approved";

    private String rejectionReason;

    private String theme = "dark";

    private String skills;
}
