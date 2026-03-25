package com.alumni.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long recipientId;       // alumni id
    private String recipientRole;   // "Alumni"

    private String type;            // MENTORSHIP_REQUEST, MENTORSHIP_ACCEPTED, MENTORSHIP_REJECTED,
                                    // CONNECT_REQUEST, CONNECT_ACCEPTED, CONNECT_REJECTED, EVENT_CREATED

    @Column(columnDefinition = "TEXT")
    private String message;

    @Column(name = "is_read")
    private boolean read = false;

    private LocalDateTime createdAt = LocalDateTime.now();
}
