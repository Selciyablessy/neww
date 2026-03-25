package com.alumni.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "mentorship_sessions")
@Data
public class MentorshipSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long mentorshipRequestId;
    private Long studentId;
    private Long alumniId;

    private String topic;
    private String agenda;
    private LocalDateTime scheduledAt;
    private String meetLink;

    // Scheduled, Completed, Cancelled
    private String status = "Scheduled";

    @Column(columnDefinition = "TEXT")
    private String notes;

    private LocalDateTime createdAt = LocalDateTime.now();
}
