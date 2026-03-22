package com.alumni.backend.repository;

import com.alumni.backend.model.Alumni;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface AlumniRepository extends JpaRepository<Alumni, Long> {
    Optional<Alumni> findByEmail(String email);
    List<Alumni> findByStatus(String status);
}
