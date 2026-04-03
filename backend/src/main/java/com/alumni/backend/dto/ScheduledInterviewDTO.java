package com.alumni.backend.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ScheduledInterviewDTO {
    // Application fields
    private Long applicationId;
    private Long jobId;
    private Long studentId;
    private String studentName;
    private String studentDepartment;
    private String status;
    private LocalDateTime appliedAt;

    private String interviewDate;
    private String interviewTime;
    private String interviewMode;
    private String interviewMeetLink;
    private String interviewVenue;
    private String interviewNotes;

    // Job fields
    private String jobTitle;
    private String company;
    private String jobType;
    private String location;
    private String duration;
    private String stipend;
    private String skills;
    private String deadline;
    private String alumniName;
}
