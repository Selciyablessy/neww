package com.alumni.backend.service;

import com.alumni.backend.model.JobPosting;
import com.alumni.backend.repository.JobPostingRepository;
import com.alumni.backend.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class JobPostingService {

    @Autowired private JobPostingRepository repo;
    @Autowired private StudentRepository studentRepository;
    @Autowired private NotificationService notificationService;

    public JobPosting create(JobPosting job) {
        JobPosting saved = repo.save(job);
        String type = saved.getType() != null ? saved.getType() : "Opportunity";
        String msg = "New " + type + " posted: \"" + saved.getTitle() + "\" at " + saved.getCompany()
                + " by " + (saved.getAlumniName() != null ? saved.getAlumniName() : "an alumni") + ".";
        studentRepository.findByStatus("Approved").forEach(s ->
            notificationService.createForRole(s.getId(), "Student", "JOB_POSTED", msg)
        );
        return saved;
    }

    public List<JobPosting> getAll() { return repo.findAll(); }

    public List<JobPosting> getByAlumni(Long alumniId) { return repo.findByAlumniId(alumniId); }

    public Optional<JobPosting> getById(Long id) { return repo.findById(id); }

    public void delete(Long id) { repo.deleteById(id); }
}
