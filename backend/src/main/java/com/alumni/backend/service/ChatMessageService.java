package com.alumni.backend.service;

import com.alumni.backend.model.ChatMessage;
import com.alumni.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class ChatMessageService {

    private final ChatMessageRepository chatMessageRepository;
    private final AlumniRepository alumniRepository;
    private final FacultyRepository facultyRepository;
    private final StudentRepository studentRepository;

    public ChatMessage send(ChatMessage msg) {
        return chatMessageRepository.save(msg);
    }

    public void unsend(Long id) {
        chatMessageRepository.deleteById(id);
    }

    public List<ChatMessage> getConversation(Long adminId, Long userId, String userRole) {
        return chatMessageRepository.findByAdminIdAndUserIdAndUserRoleOrderBySentAtAsc(adminId, userId, userRole);
    }

    public List<ChatMessage> getFacultyConversation(Long facultyId, Long userId, String userRole) {
        return chatMessageRepository.findByFacultyIdAndUserIdAndUserRoleOrderBySentAtAsc(facultyId, userId, userRole);
    }

    public List<ChatMessage> getAlumniConversation(Long alumniId, Long userId, String userRole) {
        return chatMessageRepository.findByAlumniIdAndUserIdAndUserRoleOrderBySentAtAsc(alumniId, userId, userRole);
    }

    public List<ChatMessage> getStudentConversation(Long studentId, Long userId, String userRole) {
        return chatMessageRepository.findByStudentIdAndUserIdAndUserRoleOrderBySentAtAsc(studentId, userId, userRole);
    }
    // Users Alumni/Student can chat with: Faculty + Admin
    public List<Map<String, Object>> getStaffUsers() {
        List<Map<String, Object>> users = new ArrayList<>();

        facultyRepository.findByStatus("Approved").forEach(f -> {
            Map<String, Object> u = new HashMap<>();
            u.put("id", f.getId());
            u.put("name", f.getName());
            u.put("email", f.getEmail());
            u.put("role", "Faculty");
            users.add(u);
        });

        return users;
    }

    public List<Map<String, Object>> getFacultyUsers() {
        List<Map<String, Object>> users = new ArrayList<>();

        alumniRepository.findByStatus("Approved").forEach(a -> {
            Map<String, Object> u = new HashMap<>();
            u.put("id", a.getId());
            u.put("name", a.getName());
            u.put("email", a.getEmail());
            u.put("role", "Alumni");
            users.add(u);
        });

        studentRepository.findByStatus("Approved").forEach(s -> {
            Map<String, Object> u = new HashMap<>();
            u.put("id", s.getId());
            u.put("name", s.getName());
            u.put("email", s.getEmail());
            u.put("role", "Student");
            users.add(u);
        });

        return users;
    }

    // Returns the assigned alumni mentor for a student (from accepted mentorship requests)
    public List<Map<String, Object>> getMentorForStudent(Long studentId) {
        List<Map<String, Object>> users = new ArrayList<>();
        // Add faculty (student can always chat with faculty)
        facultyRepository.findByStatus("Approved").forEach(f -> {
            Map<String, Object> u = new HashMap<>();
            u.put("id", f.getId());
            u.put("name", f.getName());
            u.put("email", f.getEmail());
            u.put("role", "Faculty");
            users.add(u);
        });
        return users;
    }

    public List<Map<String, Object>> getApprovedUsers() {
        List<Map<String, Object>> users = new ArrayList<>();

        alumniRepository.findByStatus("Approved").forEach(a -> {
            Map<String, Object> u = new HashMap<>();
            u.put("id", a.getId());
            u.put("name", a.getName());
            u.put("email", a.getEmail());
            u.put("role", "Alumni");
            users.add(u);
        });

        facultyRepository.findByStatus("Approved").forEach(f -> {
            Map<String, Object> u = new HashMap<>();
            u.put("id", f.getId());
            u.put("name", f.getName());
            u.put("email", f.getEmail());
            u.put("role", "Faculty");
            users.add(u);
        });

        studentRepository.findByStatus("Approved").forEach(s -> {
            Map<String, Object> u = new HashMap<>();
            u.put("id", s.getId());
            u.put("name", s.getName());
            u.put("email", s.getEmail());
            u.put("role", "Student");
            users.add(u);
        });

        return users;
    }
}
