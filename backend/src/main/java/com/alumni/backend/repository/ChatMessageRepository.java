package com.alumni.backend.repository;

import com.alumni.backend.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findByAdminIdAndUserIdAndUserRoleOrderBySentAtAsc(Long adminId, Long userId, String userRole);
    List<ChatMessage> findByFacultyIdAndUserIdAndUserRoleOrderBySentAtAsc(Long facultyId, Long userId, String userRole);
    List<ChatMessage> findByAlumniIdAndUserIdAndUserRoleOrderBySentAtAsc(Long alumniId, Long userId, String userRole);
    List<ChatMessage> findByStudentIdAndUserIdAndUserRoleOrderBySentAtAsc(Long studentId, Long userId, String userRole);
}
