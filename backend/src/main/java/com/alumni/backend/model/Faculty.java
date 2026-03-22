package com.alumni.backend.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "faculty")
@Data
public class Faculty {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(unique = true, nullable = false)
    private String email;

    private String password;

    private String phone;

    private String department;

    private String designation;

    private String experience;

    private String specialization;

    private String monitoringClass;

    private String monitoringSection;

    private String linkedin;

    private String role = "Faculty";

    @Column(nullable = false)
    private String status = "Approved";

    private String rejectionReason;

    private String theme = "dark";

    @Column(columnDefinition = "LONGTEXT")
    private String profilePic;

    @Column(columnDefinition = "LONGTEXT")
    private String coverPhoto;
}
