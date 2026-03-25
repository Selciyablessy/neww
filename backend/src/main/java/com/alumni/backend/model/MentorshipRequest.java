package com.alumni.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "mentorship_requests")
@Data
public class MentorshipRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long studentId;
    private String studentName;
    private String studentDepartment;

    private Long facultyId;
    private Long alumniId;

    private String topic;
    private String skillsNeeded;

    @Column(columnDefinition = "TEXT")
    private String message;

    // PendingFaculty -> PendingAlumni -> Accepted / RejectedByAlumni / Completed
    private String status = "PendingFaculty";

    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime facultyForwardedAt;
}
