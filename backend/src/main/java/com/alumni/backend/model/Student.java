package com.alumni.backend.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "student")
@Data
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(unique = true, nullable = false)
    private String email;

    private String password;

    private String phone;

    private String personalEmail;

    private String registerNumber;

    private String department;

    private String year;

    private String section;

    private String cgpa;

    private String skills;

    private String internship;

    private String linkedin;

    private String github;

    private String batch;

    private Long mentorId;

    private String mentorName;

    private String role = "Student";

    @Column(nullable = false)
    private String status = "Approved";

    private String rejectionReason;

    private String theme = "dark";

    @Column(columnDefinition = "LONGTEXT")
    private String profilePic;

    @Column(columnDefinition = "LONGTEXT")
    private String coverPhoto;
}
