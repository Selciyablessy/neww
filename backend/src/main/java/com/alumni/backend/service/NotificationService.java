package com.alumni.backend.service;

import com.alumni.backend.model.Notification;
import com.alumni.backend.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository repo;

    public Notification create(Long recipientId, String type, String message) {
        Notification n = new Notification();
        n.setRecipientId(recipientId);
        n.setRecipientRole("Alumni");
        n.setType(type);
        n.setMessage(message);
        return repo.save(n);
    }

    public Notification createForRole(Long recipientId, String role, String type, String message) {
        Notification n = new Notification();
        n.setRecipientId(recipientId);
        n.setRecipientRole(role);
        n.setType(type);
        n.setMessage(message);
        return repo.save(n);
    }

    public List<Notification> getAll(Long recipientId) {
        return repo.findByRecipientIdOrderByCreatedAtDesc(recipientId);
    }

    public List<Notification> getUnread(Long recipientId) {
        return repo.findByRecipientIdAndReadFalse(recipientId);
    }

    public long countUnread(Long recipientId) {
        return repo.countByRecipientIdAndReadFalse(recipientId);
    }

    public void markRead(Long id) {
        repo.findById(id).ifPresent(n -> { n.setRead(true); repo.save(n); });
    }

    public void markAllRead(Long recipientId) {
        List<Notification> unread = repo.findByRecipientIdAndReadFalse(recipientId);
        unread.forEach(n -> n.setRead(true));
        repo.saveAll(unread);
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }
}
