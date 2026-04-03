package com.alumni.backend.service;

import com.alumni.backend.model.JobApplication;
import com.alumni.backend.repository.JobApplicationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class JobApplicationService {

    @Autowired private JobApplicationRepository repo;

    public JobApplication apply(JobApplication app) { return repo.save(app); }

    public List<JobApplication> getByJob(Long jobId) { return repo.findByJobId(jobId); }

    public List<JobApplication> getByStudent(Long studentId) { return repo.findByStudentId(studentId); }

    public Optional<JobApplication> getById(Long id) { return repo.findById(id); }

    public Optional<JobApplication> getByJobAndStudent(Long jobId, Long studentId) {
        return repo.findByJobIdAndStudentId(jobId, studentId);
    }

    public JobApplication updateStatus(Long id, String status) {
        return repo.findById(id).map(a -> { a.setStatus(status); return repo.save(a); })
                .orElseThrow(() -> new RuntimeException("Application not found"));
    }

    // Step 5: Refer candidate
    public JobApplication addReferral(Long id, String referralNote) {
        return repo.findById(id).map(a -> {
            a.setReferralNote(referralNote);
            if ("Applied".equals(a.getStatus()) || "Shortlisted".equals(a.getStatus()))
                a.setStatus("Shortlisted");
            return repo.save(a);
        }).orElseThrow(() -> new RuntimeException("Application not found"));
    }

    // Step 6: Schedule interview
    public JobApplication scheduleInterview(Long id, String interviewDate, String interviewTime,
                                             String interviewMode, String meetLink, String venue, String notes) {
        return repo.findById(id).map(a -> {
            a.setInterviewDate(interviewDate);
            a.setInterviewTime(interviewTime);
            a.setInterviewMode(interviewMode);
            a.setInterviewMeetLink(meetLink);
            a.setInterviewVenue(venue);
            a.setInterviewNotes(notes);
            a.setStatus("InterviewScheduled");
            return repo.save(a);
        }).orElseThrow(() -> new RuntimeException("Application not found"));
    }

    // Step 8: Post-placement guidance
    public JobApplication addGuidance(Long id, String guidanceNote) {
        return repo.findById(id).map(a -> {
            a.setGuidanceNote(guidanceNote);
            return repo.save(a);
        }).orElseThrow(() -> new RuntimeException("Application not found"));
    }
}
