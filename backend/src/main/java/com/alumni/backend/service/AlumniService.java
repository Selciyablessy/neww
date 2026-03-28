package com.alumni.backend.service;

import com.alumni.backend.model.Alumni;
import com.alumni.backend.repository.AdminLoginRepository;
import com.alumni.backend.repository.AlumniRepository;
import com.alumni.backend.repository.JobPostingRepository;
import com.alumni.backend.repository.MentorshipRequestRepository;
import com.alumni.backend.repository.WorkshopRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AlumniService {

    @Autowired private AlumniRepository alumniRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private NotificationService notificationService;
    @Autowired private AdminLoginRepository adminLoginRepository;
    @Autowired private MentorshipRequestRepository mentorshipRepo;
    @Autowired private WorkshopRepository workshopRepo;
    @Autowired private JobPostingRepository jobRepo;

    public Alumni register(Alumni alumni) {
        if (alumniRepository.findByEmail(alumni.getEmail()).isPresent())
            throw new RuntimeException("Email already exists");
        alumni.setPassword(passwordEncoder.encode(alumni.getPassword()));
        Alumni saved = alumniRepository.save(alumni);
        // Notify all admins
        adminLoginRepository.findAll().forEach(admin ->
            notificationService.createForRole(admin.getId(), "Admin", "NEW_REGISTRATION",
                "New alumni registration: " + saved.getName() + " (" + saved.getEmail() + ") is pending approval.")
        );
        return saved;
    }

    public Alumni login(String email, String password) {
        Alumni alumni = alumniRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("Alumni not found"));
        if (!passwordEncoder.matches(password, alumni.getPassword()))
            throw new RuntimeException("Invalid password");
        if (!"Approved".equals(alumni.getStatus()))
            throw new RuntimeException("Account not approved yet");
        return alumni;
    }

    public List<Alumni> getAll() { return alumniRepository.findAll(); }

    public List<Map<String, Object>> getTop3ByScore() {
        return alumniRepository.findByStatus("Approved").stream()
            .map(a -> {
                long mentorCount = mentorshipRepo.countByAlumniIdAndStatus(a.getId(), "Accepted")
                                 + mentorshipRepo.countByAlumniIdAndStatus(a.getId(), "Completed");
                long workshopCount = workshopRepo.findByAlumniIdAndAlumniStatus(a.getId(), "Accepted").size();
                long internshipCount = jobRepo.findByAlumniId(a.getId()).stream()
                    .filter(j -> "Internship".equals(j.getType())).count();
                long score = (mentorCount * 20) + (workshopCount * 15) + (internshipCount * 10);
                return Map.<String, Object>of(
                    "id", a.getId(),
                    "name", a.getName() != null ? a.getName() : "",
                    "department", a.getDepartment() != null ? a.getDepartment() : "",
                    "batch", a.getBatch() != null ? a.getBatch() : "",
                    "jobTitle", a.getJobTitle() != null ? a.getJobTitle() : "",
                    "score", score,
                    "mentorCount", mentorCount,
                    "workshopCount", workshopCount,
                    "internshipCount", internshipCount
                );
            })
            .sorted(Comparator.comparingLong(m -> -((long) m.get("score"))))
            .limit(3)
            .collect(Collectors.toList());
    }

    public List<Alumni> searchApproved(String query, String batch, String department) {
        return alumniRepository.searchApproved(
            (query == null || query.isBlank()) ? null : query,
            (batch == null || batch.isBlank()) ? null : batch,
            (department == null || department.isBlank()) ? null : department
        );
    }

    public Alumni getById(Long id) {
        return alumniRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
    }

    public List<Alumni> getByStatus(String status) { return alumniRepository.findByStatus(status); }

    public Alumni update(Long id, Alumni updated) {
        Alumni alumni = alumniRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        alumni.setName(updated.getName());
        alumni.setPhone(updated.getPhone());
        alumni.setDepartment(updated.getDepartment());
        alumni.setBatch(updated.getBatch());
        alumni.setJobTitle(updated.getJobTitle());
        alumni.setAbout(updated.getAbout());
        alumni.setLinkedin(updated.getLinkedin());
        alumni.setSkills(updated.getSkills());
        if (updated.getEmail() != null && !updated.getEmail().isBlank())
            alumni.setEmail(updated.getEmail());
        return alumniRepository.save(alumni);
    }

    public Alumni approve(Long id) {
        Alumni alumni = alumniRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        alumni.setStatus("Approved");
        Alumni saved = alumniRepository.save(alumni);
        notificationService.create(saved.getId(), "PROFILE_APPROVED",
            "🎉 Your alumni account has been approved! Welcome to GradLink.");
        return saved;
    }

    public Alumni reject(Long id, String reason) {
        Alumni alumni = alumniRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        alumni.setStatus("Rejected");
        alumni.setRejectionReason(reason);
        Alumni saved = alumniRepository.save(alumni);
        notificationService.create(saved.getId(), "PROFILE_REJECTED",
            "Your alumni account was rejected. Reason: " + reason);
        return saved;
    }

    public void delete(Long id) { alumniRepository.deleteById(id); }

    public Alumni updateTheme(Long id, String theme) {
        Alumni alumni = alumniRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        alumni.setTheme(theme);
        return alumniRepository.save(alumni);
    }
}
