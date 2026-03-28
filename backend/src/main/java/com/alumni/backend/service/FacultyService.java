package com.alumni.backend.service;

import com.alumni.backend.model.Faculty;
import com.alumni.backend.repository.AdminLoginRepository;
import com.alumni.backend.repository.FacultyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FacultyService {

    @Autowired private FacultyRepository facultyRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private NotificationService notificationService;
    @Autowired private AdminLoginRepository adminLoginRepository;

    public Faculty register(Faculty faculty) {
        if (facultyRepository.findByEmail(faculty.getEmail()).isPresent())
            throw new RuntimeException("Email already exists");
        faculty.setPassword(passwordEncoder.encode(faculty.getPassword()));
        Faculty saved = facultyRepository.save(faculty);
        adminLoginRepository.findAll().forEach(admin ->
            notificationService.createForRole(admin.getId(), "Admin", "NEW_REGISTRATION",
                "New faculty registration: " + saved.getName() + " (" + saved.getEmail() + ") is pending approval.")
        );
        return saved;
    }

    public Faculty login(String email, String password) {
        Faculty faculty = facultyRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("Faculty not found"));
        if (!passwordEncoder.matches(password, faculty.getPassword()))
            throw new RuntimeException("Invalid password");
        if (!"Approved".equals(faculty.getStatus()))
            throw new RuntimeException("Account not approved yet");
        return faculty;
    }

    public List<Faculty> getAll() { return facultyRepository.findAll(); }

    public Faculty getById(Long id) { return facultyRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found")); }

    public List<Faculty> getByStatus(String status) { return facultyRepository.findByStatus(status); }

    public Faculty update(Long id, Faculty updated) {
        Faculty faculty = facultyRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        faculty.setName(updated.getName());
        faculty.setPhone(updated.getPhone());
        faculty.setDepartment(updated.getDepartment());
        faculty.setDesignation(updated.getDesignation());
        faculty.setExperience(updated.getExperience());
        faculty.setSpecialization(updated.getSpecialization());
        faculty.setMonitoringClass(updated.getMonitoringClass());
        faculty.setMonitoringSection(updated.getMonitoringSection());
        faculty.setLinkedin(updated.getLinkedin());
        if (updated.getProfilePic() != null) faculty.setProfilePic(updated.getProfilePic());
        if (updated.getCoverPhoto() != null) faculty.setCoverPhoto(updated.getCoverPhoto());
        return facultyRepository.save(faculty);
    }

    public Faculty approve(Long id) {
        Faculty faculty = facultyRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        faculty.setStatus("Approved");
        Faculty saved = facultyRepository.save(faculty);
        notificationService.createForRole(saved.getId(), "Faculty", "PROFILE_APPROVED",
            "🎉 Your faculty account has been approved! Welcome to GradLink.");
        return saved;
    }

    public Faculty reject(Long id, String reason) {
        Faculty faculty = facultyRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        faculty.setStatus("Rejected");
        faculty.setRejectionReason(reason);
        Faculty saved = facultyRepository.save(faculty);
        notificationService.createForRole(saved.getId(), "Faculty", "PROFILE_REJECTED",
            "Your faculty account was rejected. Reason: " + reason);
        return saved;
    }

    public void delete(Long id) { facultyRepository.deleteById(id); }

    public Faculty updateTheme(Long id, String theme) {
        Faculty faculty = facultyRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        faculty.setTheme(theme);
        return facultyRepository.save(faculty);
    }
}
