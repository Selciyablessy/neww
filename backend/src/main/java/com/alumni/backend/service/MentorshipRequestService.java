package com.alumni.backend.service;

import com.alumni.backend.model.MentorshipRequest;
import com.alumni.backend.model.Student;
import com.alumni.backend.repository.MentorshipRequestRepository;
import com.alumni.backend.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MentorshipRequestService {

    private final MentorshipRequestRepository repo;
    private final StudentRepository studentRepository;
    private final NotificationService notificationService;

    public MentorshipRequest send(MentorshipRequest request) {
        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found"));
        if (student.getMentorId() == null)
            throw new RuntimeException("No mentor assigned. Please contact admin.");
        request.setFacultyId(student.getMentorId());
        request.setStatus("PendingFaculty");
        request.setAlumniId(null);
        MentorshipRequest saved = repo.save(request);
        // Notify faculty
        notificationService.createForRole(
            student.getMentorId(), "Faculty", "MENTORSHIP_REQUEST",
            (student.getName() != null ? student.getName() : "A student") +
            " submitted a mentorship request" +
            (saved.getTopic() != null && !saved.getTopic().isBlank() ? ": " + saved.getTopic() : "."));
        // Notify student
        notificationService.createForRole(saved.getStudentId(), "Student", "REQUEST_SUBMITTED",
            "Your mentorship request has been submitted successfully.");
        return saved;
    }

    public MentorshipRequest forwardToAlumni(Long requestId, Long alumniId, Long facultyId) {
        MentorshipRequest req = repo.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));
        req.setAlumniId(alumniId);
        req.setFacultyId(facultyId);
        req.setStatus("PendingAlumni");
        req.setFacultyForwardedAt(LocalDateTime.now());
        MentorshipRequest saved = repo.save(req);
        notificationService.create(alumniId, "MENTORSHIP_REQUEST",
            (saved.getStudentName() != null ? saved.getStudentName() : "A student") +
            " needs mentorship" +
            (saved.getTopic() != null && !saved.getTopic().isBlank() ? ": " + saved.getTopic() : "."));
        return saved;
    }

    public MentorshipRequest updateStatus(Long id, String status) {
        MentorshipRequest req = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Mentorship request not found"));
        req.setStatus(status);
        MentorshipRequest saved = repo.save(req);

        if (saved.getStudentId() != null) {
            if ("Accepted".equals(status)) {
                notificationService.createForRole(saved.getStudentId(), "Student", "MENTORSHIP_ACCEPTED",
                    "✅ Your mentorship request has been accepted by an alumni!");
            } else if ("RejectedByAlumni".equals(status)) {
                notificationService.createForRole(saved.getStudentId(), "Student", "MENTORSHIP_REJECTED",
                    "Your mentorship request was declined. Please try another alumni.");
            } else if ("Completed".equals(status)) {
                notificationService.createForRole(saved.getStudentId(), "Student", "MENTORSHIP_COMPLETED",
                    "🎓 Your mentorship session has been marked as completed!");
            }
        }
        return saved;
    }

    public List<MentorshipRequest> getByFaculty(Long facultyId) { return repo.findByFacultyId(facultyId); }
    public List<MentorshipRequest> getAll() { return repo.findAll(); }
    public List<MentorshipRequest> getByAlumni(Long alumniId) { return repo.findByAlumniId(alumniId); }
    public List<MentorshipRequest> getByAlumniAndStatus(Long alumniId, String status) { return repo.findByAlumniIdAndStatus(alumniId, status); }
    public List<MentorshipRequest> getByStudent(Long studentId) { return repo.findByStudentId(studentId); }
    public List<MentorshipRequest> getPendingFaculty() { return repo.findByStatus("PendingFaculty"); }
    public List<MentorshipRequest> getOverdue() { return repo.findOverdue(LocalDateTime.now().minusDays(2)); }
    public long countAccepted(Long alumniId) { return repo.countByAlumniIdAndStatus(alumniId, "Accepted"); }
}
