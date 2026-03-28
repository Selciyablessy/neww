package com.alumni.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "chat_messages")
@Data
public class ChatMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long adminId;

    private Long facultyId;

    private Long alumniId;

    private Long studentId;

    private Long userId;

    private String userRole; // Alumni, Faculty, Student

    @Column(columnDefinition = "TEXT")
    private String message;

    private String senderType; // "Admin" or "User"

    private LocalDateTime sentAt = LocalDateTime.now();

    @Column(name = "is_read")
    private boolean read = false;
}
