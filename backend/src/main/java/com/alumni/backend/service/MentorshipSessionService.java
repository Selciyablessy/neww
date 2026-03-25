package com.alumni.backend.service;

import com.alumni.backend.model.MentorshipSession;
import com.alumni.backend.repository.MentorshipSessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MentorshipSessionService {

    private final MentorshipSessionRepository repo;

    public MentorshipSession schedule(MentorshipSession session) {
        return repo.save(session);
    }

    public List<MentorshipSession> getByStudent(Long studentId) {
        return repo.findByStudentId(studentId);
    }

    public List<MentorshipSession> getByAlumni(Long alumniId) {
        return repo.findByAlumniId(alumniId);
    }

    public List<MentorshipSession> getByRequest(Long requestId) {
        return repo.findByMentorshipRequestId(requestId);
    }

    public MentorshipSession updateStatus(Long id, String status) {
        MentorshipSession s = repo.findById(id).orElseThrow(() -> new RuntimeException("Session not found"));
        s.setStatus(status);
        return repo.save(s);
    }

    public MentorshipSession updateNotes(Long id, String notes) {
        MentorshipSession s = repo.findById(id).orElseThrow(() -> new RuntimeException("Session not found"));
        s.setNotes(notes);
        return repo.save(s);
    }
}
