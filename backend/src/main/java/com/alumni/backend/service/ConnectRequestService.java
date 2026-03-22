package com.alumni.backend.service;

import com.alumni.backend.model.ConnectRequest;
import com.alumni.backend.repository.ConnectRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ConnectRequestService {

    private final ConnectRequestRepository repo;

    public ConnectRequest send(Long facultyId, Long alumniId) {
        return repo.findByFacultyIdAndAlumniId(facultyId, alumniId).orElseGet(() -> {
            ConnectRequest r = new ConnectRequest();
            r.setFacultyId(facultyId);
            r.setAlumniId(alumniId);
            return repo.save(r);
        });
    }

    public ConnectRequest getStatus(Long facultyId, Long alumniId) {
        return repo.findByFacultyIdAndAlumniId(facultyId, alumniId).orElse(null);
    }

    public List<ConnectRequest> getPending(Long alumniId) {
        return repo.findByAlumniIdAndStatus(alumniId, "PENDING");
    }

    public List<ConnectRequest> getAccepted(Long alumniId) {
        return repo.findByAlumniIdAndStatus(alumniId, "ACCEPTED");
    }

    public List<ConnectRequest> getAll() {
        return repo.findAll();
    }

    public ConnectRequest updateStatus(Long id, String status) {
        ConnectRequest r = repo.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        r.setStatus(status);
        return repo.save(r);
    }
}
