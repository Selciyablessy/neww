package com.alumni.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "workshop")
@Data
public class Workshop {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Step 1: Faculty creates
    private Long facultyId;
    private String facultyName;
    private String title;
    private String topic;
    private String date;
    private String time;
    private String location;
    private String mode; // Online / Offline / Hybrid
    private Integer capacity;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "LONGTEXT")
    private String posterBase64;

    // Step 1: Alumni invite
    private Long alumniId;
    private String alumniName;
    private String alumniStatus = "Pending"; // Pending / Accepted / Declined

    // Step 2: Alumni prepares content
    @Column(columnDefinition = "TEXT")
    private String alumniPreparationNote;

    // Step 3: Faculty publishes
    private String workshopStatus = "Draft"; // Draft / Published / Ongoing / Completed
    private String meetLink;

    // Step 5: Shortlisting
    private Boolean shortlistingEnabled = false;

    // Step 8: Feedback
    private Boolean feedbackEnabled = false;

    // Step 9: Certificates
    private Boolean certificatesIssued = false;

    // Step 10: Post-workshop resources
    @Column(columnDefinition = "TEXT")
    private String resources;

    // Alumni self-proposal flag
    private Boolean proposedByAlumni = false;

    private LocalDateTime createdAt = LocalDateTime.now();
}
