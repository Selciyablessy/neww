package com.alumni.backend.repository;

import com.alumni.backend.model.WorkshopRegistration;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface WorkshopRegistrationRepository extends JpaRepository<WorkshopRegistration, Long> {
    List<WorkshopRegistration> findByWorkshopId(Long workshopId);
    List<WorkshopRegistration> findByStudentId(Long studentId);
    Optional<WorkshopRegistration> findByWorkshopIdAndStudentId(Long workshopId, Long studentId);
    List<WorkshopRegistration> findByWorkshopIdAndShortlisted(Long workshopId, Boolean shortlisted);
}
