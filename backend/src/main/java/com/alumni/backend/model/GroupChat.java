package com.alumni.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "group_chats")
@Data
public class GroupChat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private Long createdByFacultyId;

    @Column(columnDefinition = "TEXT")
    private String memberIds; // JSON array: [{"id":1,"role":"Alumni","name":"..."},...]

    private LocalDateTime createdAt = LocalDateTime.now();
}
