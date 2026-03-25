package com.alumni.backend.repository;

import com.alumni.backend.model.Workshop;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface WorkshopRepository extends JpaRepository<Workshop, Long> {
    List<Workshop> findByFacultyId(Long facultyId);
    List<Workshop> findByAlumniId(Long alumniId);
    List<Workshop> findByWorkshopStatus(String status);
    List<Workshop> findByAlumniIdAndAlumniStatus(Long alumniId, String alumniStatus);
    List<Workshop> findByProposedByAlumniTrue();
}
