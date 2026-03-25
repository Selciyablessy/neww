package com.alumni.backend.repository;

import com.alumni.backend.model.Alumni;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface AlumniRepository extends JpaRepository<Alumni, Long> {
    Optional<Alumni> findByEmail(String email);
    List<Alumni> findByStatus(String status);

    @Query("SELECT a FROM Alumni a WHERE a.status = 'Approved' " +
           "AND (:batch IS NULL OR LOWER(a.batch) = LOWER(:batch)) " +
           "AND (:department IS NULL OR LOWER(a.department) = LOWER(:department)) " +
           "AND (:query IS NULL OR LOWER(a.name) LIKE LOWER(CONCAT('%', :query, '%')) " +
                "OR LOWER(a.skills) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<Alumni> searchApproved(@Param("query") String query,
                                @Param("batch") String batch,
                                @Param("department") String department);
}
