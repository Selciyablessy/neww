package com.alumni.backend.repository;

import com.alumni.backend.model.ConnectRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ConnectRequestRepository extends JpaRepository<ConnectRequest, Long> {
    Optional<ConnectRequest> findByFacultyIdAndAlumniId(Long facultyId, Long alumniId);
    List<ConnectRequest> findByAlumniIdAndStatus(Long alumniId, String status);
    List<ConnectRequest> findByFacultyId(Long facultyId);
    List<ConnectRequest> findByAlumniId(Long alumniId);
}
