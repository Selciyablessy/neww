package com.alumni.backend.controller;

import com.alumni.backend.dto.ScheduledInterviewDTO;
import com.alumni.backend.model.JobApplication;
import com.alumni.backend.model.JobPosting;
import com.alumni.backend.repository.StudentRepository;
import com.alumni.backend.service.JobApplicationService;
import com.alumni.backend.service.JobPostingService;
import com.alumni.backend.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "*")
public class JobPostingController {

    @Autowired private JobPostingService jobService;
    @Autowired private JobApplicationService appService;
    @Autowired private NotificationService notifService;
    @Autowired private StudentRepository studentRepo;

    // ── Step 1: Post opportunity ──────────────────────────────────────────────
    @PostMapping
    public ResponseEntity<JobPosting> create(@RequestBody JobPosting job) {
        JobPosting saved = jobService.create(job);
        // Step 2: Notify all approved students (wrapped so a failure doesn't break the post)
        try {
            studentRepo.findByStatus("Approved").forEach(s ->
                notifService.createForRole(s.getId(), "Student", "JOB_POSTED",
                    "New " + saved.getType() + " opportunity: \"" + saved.getTitle()
                    + "\" at " + saved.getCompany() + " posted by " + saved.getAlumniName()
                    + ". Deadline: " + saved.getDeadline())
            );
        } catch (Exception ignored) {}
        return ResponseEntity.ok(saved);
    }

    @GetMapping
    public ResponseEntity<List<JobPosting>> getAll() {
        return ResponseEntity.ok(jobService.getAll());
    }

    @GetMapping("/alumni/{alumniId}")
    public ResponseEntity<List<JobPosting>> getByAlumni(@PathVariable Long alumniId) {
        return ResponseEntity.ok(jobService.getByAlumni(alumniId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        jobService.delete(id);
        return ResponseEntity.ok().build();
    }

    // ── Step 3: Student applies ───────────────────────────────────────────────
    @PostMapping("/{jobId}/apply")
    public ResponseEntity<?> apply(@PathVariable Long jobId, @RequestBody JobApplication app) {
        if (appService.getByJobAndStudent(jobId, app.getStudentId()).isPresent())
            return ResponseEntity.badRequest().body("Already applied");
        app.setJobId(jobId);
        JobApplication saved = appService.apply(app);
        // Notify alumni that a student applied
        jobService.getById(jobId).ifPresent(job ->
            notifService.create(job.getAlumniId(), "JOB_APPLICATION",
                app.getStudentName() + " applied for \"" + job.getTitle() + "\" at " + job.getCompany())
        );
        return ResponseEntity.ok(saved);
    }

    // ── Step 4: Alumni reviews — get all applications for a job ──────────────
    @GetMapping("/{jobId}/applications")
    public ResponseEntity<List<JobApplication>> getApplications(@PathVariable Long jobId) {
        return ResponseEntity.ok(appService.getByJob(jobId));
    }

    @GetMapping("/applications/student/{studentId}")
    public ResponseEntity<List<JobApplication>> getStudentApplications(@PathVariable Long studentId) {
        return ResponseEntity.ok(appService.getByStudent(studentId));
    }

    @GetMapping("/applications/student/{studentId}/interviews")
    public ResponseEntity<List<ScheduledInterviewDTO>> getStudentInterviews(@PathVariable Long studentId) {
        List<ScheduledInterviewDTO> result = appService.getByStudent(studentId).stream()
            .filter(a -> "InterviewScheduled".equals(a.getStatus()))
            .map(a -> {
                ScheduledInterviewDTO dto = new ScheduledInterviewDTO();
                dto.setApplicationId(a.getId());
                dto.setJobId(a.getJobId());
                dto.setStudentId(a.getStudentId());
                dto.setStudentName(a.getStudentName());
                dto.setStudentDepartment(a.getStudentDepartment());
                dto.setStatus(a.getStatus());
                dto.setAppliedAt(a.getAppliedAt());
                dto.setInterviewDate(a.getInterviewDate());
                dto.setInterviewTime(a.getInterviewTime());
                dto.setInterviewMode(a.getInterviewMode());
                dto.setInterviewMeetLink(a.getInterviewMeetLink());
                dto.setInterviewVenue(a.getInterviewVenue());
                dto.setInterviewNotes(a.getInterviewNotes());
                jobService.getById(a.getJobId()).ifPresent(job -> {
                    dto.setJobTitle(job.getTitle());
                    dto.setCompany(job.getCompany());
                    dto.setJobType(job.getType());
                    dto.setLocation(job.getLocation());
                    dto.setDuration(job.getDuration());
                    dto.setStipend(job.getStipend());
                    dto.setSkills(job.getSkills());
                    dto.setDeadline(job.getDeadline());
                    dto.setAlumniName(job.getAlumniName());
                });
                return dto;
            }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/applications/{appId}")
    public ResponseEntity<JobApplication> getApplication(@PathVariable Long appId) {
        return appService.getById(appId)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    // ── Step 4 & 7: Update status (Shortlisted / Rejected / Selected) ─────────
    @PatchMapping("/applications/{appId}/status")
    public ResponseEntity<JobApplication> updateStatus(@PathVariable Long appId,
                                                        @RequestBody Map<String, String> body) {
        JobApplication updated = appService.updateStatus(appId, body.get("status"));
        try {
            if (updated.getStudentId() != null) {
                notifService.createForRole(updated.getStudentId(), "Student", "APPLICATION_STATUS",
                    "Your application status has been updated to: " + updated.getStatus());
            }
        } catch (Exception ignored) {}
        return ResponseEntity.ok(updated);
    }

    // ── Step 5: Alumni refers candidate (adds referral note) ─────────────────
    @PatchMapping("/applications/{appId}/refer")
    public ResponseEntity<JobApplication> refer(@PathVariable Long appId,
                                                 @RequestBody Map<String, String> body) {
        JobApplication updated = appService.addReferral(appId, body.get("referralNote"));
        try {
            if (updated.getStudentId() != null) {
                notifService.createForRole(updated.getStudentId(), "Student", "JOB_REFERRAL",
                    "You have been referred internally. Note: " + body.get("referralNote"));
            }
        } catch (Exception ignored) {}
        return ResponseEntity.ok(updated);
    }

    // ── Step 6: Schedule interview ────────────────────────────────────────────
    @PatchMapping("/applications/{appId}/interview")
    public ResponseEntity<JobApplication> scheduleInterview(@PathVariable Long appId,
                                                             @RequestBody Map<String, String> body) {
        JobApplication updated = appService.scheduleInterview(
            appId, body.get("interviewDate"), body.get("interviewTime"),
            body.get("interviewMode"), body.get("meetLink"), body.get("venue"), body.get("notes"));
        try {
            if (updated.getStudentId() != null) {
                String msg = "Your interview is scheduled on " + body.get("interviewDate")
                    + " at " + body.get("interviewTime")
                    + " (" + body.get("interviewMode") + "). Best of luck!";
                notifService.createForRole(updated.getStudentId(), "Student", "INTERVIEW_SCHEDULED", msg);
            }
        } catch (Exception ignored) {}
        return ResponseEntity.ok(updated);
    }

    // ── Step 8: Post-placement guidance ──────────────────────────────────────
    @PatchMapping("/applications/{appId}/guidance")
    public ResponseEntity<JobApplication> addGuidance(@PathVariable Long appId,
                                                       @RequestBody Map<String, String> body) {
        JobApplication updated = appService.addGuidance(appId, body.get("guidanceNote"));
        try {
            if (updated.getStudentId() != null) {
                notifService.createForRole(updated.getStudentId(), "Student", "PLACEMENT_GUIDANCE",
                    "Your alumni mentor has shared post-placement guidance. Check your internship portal.");
            }
        } catch (Exception ignored) {}
        return ResponseEntity.ok(updated);
    }
}
