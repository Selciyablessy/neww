package com.alumni.backend.service;

import com.alumni.backend.model.JobPosting;
import com.alumni.backend.repository.JobPostingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class JobPostingService {

    @Autowired private JobPostingRepository repo;

    public JobPosting create(JobPosting job) { return repo.save(job); }

    public List<JobPosting> getAll() { return repo.findAll(); }

    public List<JobPosting> getByAlumni(Long alumniId) { return repo.findByAlumniId(alumniId); }

    public Optional<JobPosting> getById(Long id) { return repo.findById(id); }

    public void delete(Long id) { repo.deleteById(id); }
}
