package com.alumni.backend.repository;

import com.alumni.backend.model.CareerEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CareerEntryRepository extends JpaRepository<CareerEntry, Long> {
    List<CareerEntry> findByAlumniId(Long alumniId);
}
