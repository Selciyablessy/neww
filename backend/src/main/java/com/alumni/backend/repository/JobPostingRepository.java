package com.alumni.backend.repository;

import com.alumni.backend.model.JobPosting;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface JobPostingRepository extends JpaRepository<JobPosting, Long> {
    List<JobPosting> findByAlumniId(Long alumniId);
}
