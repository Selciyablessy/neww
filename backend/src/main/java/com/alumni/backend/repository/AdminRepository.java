package com.alumni.backend.repository;

import com.alumni.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AdminRepository extends JpaRepository<User, Long> {
    List<User> findByRole(User.Role role);
    List<User> findByStatus(String status);
    List<User> findByRoleAndStatus(User.Role role, String status);
}
