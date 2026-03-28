package com.alumni.backend.repository;

import com.alumni.backend.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByRecipientIdOrderByCreatedAtDesc(Long recipientId);
    List<Notification> findByRecipientIdAndReadFalse(Long recipientId);
    long countByRecipientIdAndReadFalse(Long recipientId);
    List<Notification> findByRecipientIdAndRecipientRole(Long recipientId, String role);
    List<Notification> findByRecipientIdAndRecipientRoleOrderByCreatedAtDesc(Long recipientId, String role);
    List<Notification> findByRecipientIdAndRecipientRoleAndReadFalse(Long recipientId, String role);
    long countByRecipientIdAndRecipientRoleAndReadFalse(Long recipientId, String role);
    boolean existsByRecipientIdAndTypeAndMessage(Long recipientId, String type, String message);
}
