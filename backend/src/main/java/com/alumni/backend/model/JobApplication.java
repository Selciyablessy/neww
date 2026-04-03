package com.alumni.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "job_application")
@Data
public class JobApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long jobId;
    private Long studentId;
    private String studentName;
    private String studentDepartment;

    @Column(columnDefinition = "LONGTEXT")
    private String resumeBase64;

    private String status = "Applied"; // Applied, Shortlisted, InterviewScheduled, Rejected, Selected

    // Step 5: Referral
    @Column(columnDefinition = "TEXT")
    private String referralNote;

    // Step 6: Interview
    private String interviewDate;
    private String interviewTime;
    private String interviewMode; // Online / In-Person
    private String interviewMeetLink;
    private String interviewVenue;

    @Column(columnDefinition = "TEXT")
    private String interviewNotes;

    // Step 8: Post-placement guidance
    @Column(columnDefinition = "TEXT")
    private String guidanceNote;

    private LocalDateTime appliedAt = LocalDateTime.now();
}
