package com.alumni.backend.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "career_entries")
@Data
public class CareerEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long alumniId;

    private String title;
    private String organization;
    private String startDate;
    private String endDate;

    @Column(columnDefinition = "TEXT")
    private String description;
}
