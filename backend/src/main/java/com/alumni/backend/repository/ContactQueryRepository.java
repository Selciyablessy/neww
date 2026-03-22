package com.alumni.backend.repository;

import com.alumni.backend.model.ContactQuery;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ContactQueryRepository extends JpaRepository<ContactQuery, Long> {
    List<ContactQuery> findByRole(String role);
}
