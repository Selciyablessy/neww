package com.alumni.backend.service;

import com.alumni.backend.model.Student;
import com.alumni.backend.repository.AdminLoginRepository;
import com.alumni.backend.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StudentService {

    @Autowired private StudentRepository studentRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private NotificationService notificationService;
    @Autowired private AdminLoginRepository adminLoginRepository;

    public Student register(Student student) {
        if (studentRepository.findByEmail(student.getEmail()).isPresent())
            throw new RuntimeException("Email already exists");
        student.setPassword(passwordEncoder.encode(student.getPassword()));
        Student saved = studentRepository.save(student);
        adminLoginRepository.findAll().forEach(admin ->
            notificationService.createForRole(admin.getId(), "Admin", "NEW_REGISTRATION",
                "New student registration: " + saved.getName() + " (" + saved.getEmail() + ") is pending approval.")
        );
        return saved;
    }

    public Student login(String email, String password) {
        Student student = studentRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("Student not found"));
        if (!passwordEncoder.matches(password, student.getPassword()))
            throw new RuntimeException("Invalid password");
        if (!"Approved".equals(student.getStatus()))
            throw new RuntimeException("Account not approved yet");
        return student;
    }

    public List<Student> getAll() { return studentRepository.findAll(); }

    public Student getById(Long id) {
        return studentRepository.findById(id).orElseThrow(() -> new RuntimeException("Student not found"));
    }

    public List<Student> getByStatus(String status) { return studentRepository.findByStatus(status); }

    public Student update(Long id, Student updated) {
        Student student = studentRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        student.setName(updated.getName());
        student.setPhone(updated.getPhone());
        if (updated.getRegisterNumber() != null && !updated.getRegisterNumber().equals(student.getRegisterNumber())) {
            studentRepository.findByRegisterNumber(updated.getRegisterNumber())
                .ifPresent(existing -> { throw new RuntimeException("Register number already in use"); });
        }
        student.setRegisterNumber(updated.getRegisterNumber());
        student.setBatch(updated.getBatch());
        student.setDepartment(updated.getDepartment());
        student.setYear(updated.getYear());
        student.setSection(updated.getSection());
        student.setCgpa(updated.getCgpa());
        student.setSkills(updated.getSkills());
        student.setInternship(updated.getInternship());
        student.setLinkedin(updated.getLinkedin());
        student.setGithub(updated.getGithub());
        student.setPersonalEmail(updated.getPersonalEmail());
        if (updated.getProfilePic() != null) student.setProfilePic(updated.getProfilePic());
        if (updated.getCoverPhoto() != null) student.setCoverPhoto(updated.getCoverPhoto());
        return studentRepository.save(student);
    }

    public Student approve(Long id) {
        Student student = studentRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        student.setStatus("Approved");
        Student saved = studentRepository.save(student);
        notificationService.createForRole(saved.getId(), "Student", "PROFILE_APPROVED",
            "🎉 Your student account has been approved! Welcome to GradLink.");
        return saved;
    }

    public Student reject(Long id, String reason) {
        Student student = studentRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        student.setStatus("Rejected");
        student.setRejectionReason(reason);
        Student saved = studentRepository.save(student);
        notificationService.createForRole(saved.getId(), "Student", "PROFILE_REJECTED",
            "Your student account was rejected. Reason: " + reason);
        return saved;
    }

    public List<Student> getByDepartment(String dept) { return studentRepository.findByDepartment(dept); }

    public Student assignMentor(Long studentId, Long mentorId, String mentorName) {
        Student student = studentRepository.findById(studentId).orElseThrow(() -> new RuntimeException("Student not found"));
        student.setMentorId(mentorId);
        student.setMentorName(mentorName);
        Student saved = studentRepository.save(student);
        notificationService.createForRole(saved.getId(), "Student", "MENTOR_ASSIGNED",
            "A mentor has been assigned to you: " + mentorName);
        return saved;
    }

    public void removeMentor(Long studentId) {
        Student student = studentRepository.findById(studentId).orElseThrow(() -> new RuntimeException("Student not found"));
        student.setMentorId(null);
        student.setMentorName(null);
        studentRepository.save(student);
    }

    public void delete(Long id) { studentRepository.deleteById(id); }

    public Student updateTheme(Long id, String theme) {
        Student student = studentRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        student.setTheme(theme);
        return studentRepository.save(student);
    }
}
