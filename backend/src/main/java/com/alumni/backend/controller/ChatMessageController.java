package com.alumni.backend.controller;

import com.alumni.backend.model.ChatMessage;
import com.alumni.backend.service.ChatMessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatMessageController {

    private final ChatMessageService chatMessageService;

    @PostMapping("/send")
    public ChatMessage send(@RequestBody ChatMessage msg) {
        return chatMessageService.send(msg);
    }

    @GetMapping("/conversation")
    public List<ChatMessage> getConversation(
            @RequestParam Long adminId,
            @RequestParam Long userId,
            @RequestParam String userRole) {
        return chatMessageService.getConversation(adminId, userId, userRole);
    }

    @GetMapping("/faculty-conversation")
    public List<ChatMessage> getFacultyConversation(
            @RequestParam Long facultyId,
            @RequestParam Long userId,
            @RequestParam String userRole) {
        return chatMessageService.getFacultyConversation(facultyId, userId, userRole);
    }

    @GetMapping("/users")
    public List<Map<String, Object>> getApprovedUsers() {
        return chatMessageService.getApprovedUsers();
    }

    @GetMapping("/faculty-users")
    public List<Map<String, Object>> getFacultyUsers() {
        return chatMessageService.getFacultyUsers();
    }

    @DeleteMapping("/{id}")
    public void unsend(@PathVariable Long id) {
        chatMessageService.unsend(id);
    }

    @GetMapping("/staff-users")
    public List<Map<String, Object>> getStaffUsers() {
        return chatMessageService.getStaffUsers();
    }

    @GetMapping("/alumni-conversation")
    public List<ChatMessage> getAlumniConversation(
            @RequestParam Long alumniId,
            @RequestParam Long userId,
            @RequestParam String userRole) {
        return chatMessageService.getAlumniConversation(alumniId, userId, userRole);
    }

    @GetMapping("/student-conversation")
    public List<ChatMessage> getStudentConversation(
            @RequestParam Long studentId,
            @RequestParam Long userId,
            @RequestParam String userRole) {
        return chatMessageService.getStudentConversation(studentId, userId, userRole);
    }

    @GetMapping("/unread-count")
    public Map<String, Object> getUnreadCount(
            @RequestParam Long userId,
            @RequestParam String role) {
        long count = 0;
        if ("Admin".equals(role)) {
            count = chatMessageService.getUnreadAdminCount(userId);
        } else if ("Faculty".equals(role)) {
            count = chatMessageService.getUnreadFacultyCount(userId);
        } else if ("Alumni".equals(role)) {
            count = chatMessageService.getUnreadAlumniCount(userId);
        } else if ("Student".equals(role)) {
            count = chatMessageService.getUnreadStudentCount(userId);
        }
        return Map.of("count", count);
    }

    @GetMapping("/unread-per-user")
    public Map<String, Long> getUnreadPerUser(
            @RequestParam Long userId,
            @RequestParam String role) {
        return chatMessageService.getUnreadPerUser(userId, role);
    }

    @PatchMapping("/mark-read")
    public void markConversationRead(
            @RequestParam Long userId,
            @RequestParam String role,
            @RequestParam Long otherUserId,
            @RequestParam String otherRole) {
        chatMessageService.markConversationRead(userId, role, otherUserId, otherRole);
    }
}
