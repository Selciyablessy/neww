package com.alumni.backend.repository;

import com.alumni.backend.model.Post;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PostRepository extends JpaRepository<Post, Long> {
    List<Post> findByAlumniIdOrderByCreatedAtDesc(Long alumniId);
    List<Post> findAllByOrderByCreatedAtDesc();
}
