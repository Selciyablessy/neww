package com.alumni.backend.repository;

import com.alumni.backend.model.MentorshipSession;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MentorshipSessionRepository extends JpaRepository<MentorshipSession, Long> {
    List<MentorshipSession> findByStudentId(Long studentId);
    List<MentorshipSession> findByAlumniId(Long alumniId);
    List<MentorshipSession> findByMentorshipRequestId(Long mentorshipRequestId);
}
