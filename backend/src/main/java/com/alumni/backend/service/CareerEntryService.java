package com.alumni.backend.service;

import com.alumni.backend.model.CareerEntry;
import com.alumni.backend.repository.CareerEntryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CareerEntryService {

    private final CareerEntryRepository repo;

    public CareerEntry create(CareerEntry entry) {
        return repo.save(entry);
    }

    public List<CareerEntry> getByAlumni(Long alumniId) {
        return repo.findByAlumniId(alumniId);
    }

    public CareerEntry update(Long id, CareerEntry updated) {
        CareerEntry entry = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Career entry not found"));
        entry.setTitle(updated.getTitle());
        entry.setOrganization(updated.getOrganization());
        entry.setStartDate(updated.getStartDate());
        entry.setEndDate(updated.getEndDate());
        entry.setDescription(updated.getDescription());
        return repo.save(entry);
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }
}
