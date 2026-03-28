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

    public long getUnreadAdminCount(Long adminId) {
        return chatMessageRepository.countByAdminIdAndReadFalseAndSenderTypeNot(adminId, "Admin");
    }

    public long getUnreadFacultyCount(Long facultyId) {
        return chatMessageRepository.countByFacultyIdAndReadFalseAndSenderTypeNot(facultyId, "Faculty");
    }

    public long getUnreadAlumniCount(Long alumniId) {
        return chatMessageRepository.countByAlumniIdAndReadFalseAndSenderTypeNot(alumniId, "Alumni");
    }

    public long getUnreadStudentCount(Long studentId) {
        return chatMessageRepository.countByStudentIdAndReadFalseAndSenderTypeNot(studentId, "Student");
    }

    public Map<String, Long> getUnreadPerUser(Long userId, String role) {
        if (userId == null || role == null) return Map.of();
        List<ChatMessageRepository.UnreadCount> rows;
        String senderType = role;

        switch (role) {
            case "Admin":
                rows = chatMessageRepository.findUnreadByAdminIdGrouped(userId, senderType);
                break;
            case "Faculty":
                rows = chatMessageRepository.findUnreadByFacultyIdGrouped(userId, senderType);
                break;
            case "Alumni":
                rows = chatMessageRepository.findUnreadByAlumniIdGrouped(userId, senderType);
                break;
            case "Student":
                rows = chatMessageRepository.findUnreadByStudentIdGrouped(userId, senderType);
                break;
            default:
                return Map.of();
        }

        Map<String, Long> result = new HashMap<>();
        for (ChatMessageRepository.UnreadCount c : rows) {
            result.put(c.getUserRole() + "-" + c.getUserId(), c.getCount());
        }
        return result;
    }

    public void markConversationRead(Long userId, String role, Long otherUserId, String otherRole) {
        if (userId == null || role == null || otherUserId == null || otherRole == null) return;

        switch (role) {
            case "Admin":
                chatMessageRepository.markAdminConversationRead(userId, otherUserId, otherRole, "Admin");
                break;
            case "Faculty":
                chatMessageRepository.markFacultyConversationRead(userId, otherUserId, otherRole, "Faculty");
                break;
            case "Alumni":
                chatMessageRepository.markAlumniConversationRead(userId, otherUserId, otherRole, "Alumni");
                break;
            case "Student":
                chatMessageRepository.markStudentConversationRead(userId, otherUserId, otherRole, "Student");
                break;
        }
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
