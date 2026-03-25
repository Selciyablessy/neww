package com.alumni.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "job_posting")
@Data
public class JobPosting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long alumniId;
    private String alumniName;

    private String title;
    private String company;
    private String type; // "Job" or "Internship"
    private String location;
    private String duration;
    private String stipend;
    private String skills;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String deadline;
    private LocalDateTime createdAt = LocalDateTime.now();
}
