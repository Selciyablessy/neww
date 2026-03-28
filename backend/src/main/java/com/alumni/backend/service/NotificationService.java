package com.alumni.backend.service;

import java.util.List;
import java.util.Map;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import com.alumni.backend.model.Notification;
import com.alumni.backend.repository.NotificationRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository repo;
    private final SimpMessagingTemplate messagingTemplate;

    public Notification create(Long recipientId, String type, String message) {
        return createForRole(recipientId, "Alumni", type, message);
    }

    public Notification createForRole(Long recipientId, String role, String type, String message) {
        Notification n = new Notification();
        n.setRecipientId(recipientId);
        n.setRecipientRole(role);
        n.setType(type);
        n.setMessage(message);
        Notification saved = repo.save(n);

        // Push real-time via WebSocket
        messagingTemplate.convertAndSend(
            "/topic/notifications/" + recipientId,
            (Object) Map.of(
                "id",          saved.getId(),
                "type",        saved.getType(),
                "message",     saved.getMessage(),
                "recipientId", saved.getRecipientId(),
                "role",        saved.getRecipientRole(),
                "read",        false,
                "createdAt",   saved.getCreatedAt().toString()
            )
        );

        return saved;
    }

    public List<Notification> getAll(Long recipientId) {
        return repo.findByRecipientIdOrderByCreatedAtDesc(recipientId);
    }

    public List<Notification> getAllForRole(Long recipientId, String role) {
        return repo.findByRecipientIdAndRecipientRoleOrderByCreatedAtDesc(recipientId, role);
    }

    public List<Notification> getUnread(Long recipientId) {
        return repo.findByRecipientIdAndReadFalse(recipientId);
    }

    public List<Notification> getUnreadForRole(Long recipientId, String role) {
        return repo.findByRecipientIdAndRecipientRoleAndReadFalse(recipientId, role);
    }

    public long countUnread(Long recipientId) {
        return repo.countByRecipientIdAndReadFalse(recipientId);
    }

    public long countUnreadForRole(Long recipientId, String role) {
        return repo.countByRecipientIdAndRecipientRoleAndReadFalse(recipientId, role);
    }

    public void markRead(Long id) {
        repo.findById(id).ifPresent(n -> { n.setRead(true); repo.save(n); });
    }

    public void markAllRead(Long recipientId) {
        List<Notification> unread = repo.findByRecipientIdAndReadFalse(recipientId);
        unread.forEach(n -> n.setRead(true));
        repo.saveAll(unread);
    }

    public void markAllReadForRole(Long recipientId, String role) {
        List<Notification> unread = repo.findByRecipientIdAndRecipientRoleAndReadFalse(recipientId, role);
        unread.forEach(n -> n.setRead(true));
        repo.saveAll(unread);
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }

    public void deleteForUser(Long id, Long userId) {
        repo.findById(id).ifPresent(n -> {
            if (n.getRecipientId().equals(userId)) repo.deleteById(id);
        });
    }
}
