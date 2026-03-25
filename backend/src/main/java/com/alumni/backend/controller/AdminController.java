package com.alumni.backend.controller;

import com.alumni.backend.model.User;
import com.alumni.backend.service.AdminService;
import com.alumni.backend.repository.AlumniRepository;
import com.alumni.backend.repository.FacultyRepository;
import com.alumni.backend.repository.StudentRepository;
import com.alumni.backend.repository.EventRepository;
import com.alumni.backend.repository.MentorshipRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:3000")
public class AdminController {

    @Autowired private AdminService adminService;
    @Autowired private AlumniRepository alumniRepository;
    @Autowired private FacultyRepository facultyRepository;
    @Autowired private StudentRepository studentRepository;
    @Autowired private EventRepository eventRepository;
    @Autowired private MentorshipRequestRepository mentorshipRequestRepository;

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalAlumni", alumniRepository.findByStatus("Approved").size());
        stats.put("totalFaculty", facultyRepository.findByStatus("Approved").size());
        stats.put("totalStudents", studentRepository.findByStatus("Approved").size());
        stats.put("totalEvents", eventRepository.count());
        stats.put("pendingAlumni", alumniRepository.findByStatus("Pending").size());
        stats.put("pendingFaculty", facultyRepository.findByStatus("Pending").size());
        stats.put("pendingStudents", studentRepository.findByStatus("Pending").size());
        stats.put("activeMentorships", mentorshipRequestRepository.findByStatus("Accepted").size());
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/alumni")
    public List<User> getAlumni() {
        return adminService.getUsersByRole(User.Role.Alumni);
    }

    @GetMapping("/faculty")
    public List<User> getFaculty() {
        return adminService.getUsersByRole(User.Role.Faculty);
    }

    @GetMapping("/students")
    public List<User> getStudents() {
        return adminService.getUsersByRole(User.Role.Student);
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        try {
            adminService.deleteUser(id);
            return ResponseEntity.ok("User deleted");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/users/pending")
    public List<User> getPendingUsers() {
        return adminService.getUsersByStatus("Pending");
    }

    @GetMapping("/users/approved")
    public List<User> getApprovedUsers() {
        return adminService.getUsersByStatus("Approved");
    }

    @GetMapping("/users/rejected")
    public List<User> getRejectedUsers() {
        return adminService.getUsersByStatus("Rejected");
    }

    @PutMapping("/users/{id}/approve")
    public ResponseEntity<?> approveUser(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(adminService.approveUser(id));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/users/{id}/reject")
    public ResponseEntity<?> rejectUser(@PathVariable Long id, @RequestBody java.util.Map<String, String> body) {
        try {
            return ResponseEntity.ok(adminService.rejectUser(id, body.get("reason")));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody User user) {
        try {
            return ResponseEntity.ok(adminService.updateUser(id, user));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
