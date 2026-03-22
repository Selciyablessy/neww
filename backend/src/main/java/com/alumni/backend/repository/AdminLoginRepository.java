package com.alumni.backend.repository;

import com.alumni.backend.model.Admin;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AdminLoginRepository extends JpaRepository<Admin, Long> {
    Optional<Admin> findByEmail(String email);
}
