package com.alumni.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "post_comments")
@Data
public class PostComment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "post_id")
    private Post post;

    private Long authorId;
    private String authorName;
    private String authorRole;

    @Column(columnDefinition = "TEXT")
    private String text;

    private int likes = 0;

    private LocalDateTime createdAt = LocalDateTime.now();
}
