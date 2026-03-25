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
    private final NotificationService notificationService;

    public ConnectRequest send(Long facultyId, Long alumniId) {
        return repo.findByFacultyIdAndAlumniId(facultyId, alumniId).orElseGet(() -> {
            ConnectRequest r = new ConnectRequest();
            r.setFacultyId(facultyId);
            r.setAlumniId(alumniId);
            ConnectRequest saved = repo.save(r);
            notificationService.create(
                alumniId,
                "CONNECT_REQUEST",
                "A faculty member sent you a connection request."
            );
            return saved;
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
        ConnectRequest saved = repo.save(r);
        if ("ACCEPTED".equals(status) || "REJECTED".equals(status)) {
            notificationService.create(
                saved.getAlumniId(),
                "CONNECT_" + status,
                "Your connection request has been " + status.toLowerCase() + "."
            );
        }
        return saved;
    }
}
