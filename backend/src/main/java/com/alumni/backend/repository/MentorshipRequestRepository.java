package com.alumni.backend.repository;

import com.alumni.backend.model.MentorshipRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface MentorshipRequestRepository extends JpaRepository<MentorshipRequest, Long> {
    List<MentorshipRequest> findByAlumniId(Long alumniId);
    List<MentorshipRequest> findByAlumniIdAndStatus(Long alumniId, String status);
    List<MentorshipRequest> findByStudentId(Long studentId);
    List<MentorshipRequest> findByStatus(String status);
    List<MentorshipRequest> findByFacultyId(Long facultyId);
    long countByAlumniIdAndStatus(Long alumniId, String status);

    @Query("SELECT m FROM MentorshipRequest m WHERE m.status = 'PendingAlumni' AND m.facultyForwardedAt < :cutoff")
    List<MentorshipRequest> findOverdue(@Param("cutoff") LocalDateTime cutoff);
}
