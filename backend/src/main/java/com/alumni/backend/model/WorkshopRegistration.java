package com.alumni.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "workshop_registration",
       uniqueConstraints = @UniqueConstraint(columnNames = {"workshop_id", "student_id"}))
@Data
public class WorkshopRegistration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "workshop_id", nullable = false)
    private Long workshopId;

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    private String studentName;
    private String studentDepartment;
    private String studentEmail;

    // Step 5: Shortlisting
    private Boolean shortlisted = false;

    // Step 7: Hands-on task
    private Boolean taskSubmitted = false;

    @Column(columnDefinition = "TEXT")
    private String taskContent;

    // Step 8: Feedback
    private Boolean feedbackSubmitted = false;
    private Integer feedbackRating; // 1-5
    @Column(columnDefinition = "TEXT")
    private String feedbackText;

    // Step 9: Certificate
    private Boolean certificateIssued = false;

    private LocalDateTime registeredAt = LocalDateTime.now();
}
