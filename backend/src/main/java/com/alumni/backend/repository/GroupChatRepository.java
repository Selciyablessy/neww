package com.alumni.backend.repository;

import com.alumni.backend.model.GroupChat;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GroupChatRepository extends JpaRepository<GroupChat, Long> {
    List<GroupChat> findByCreatedByFacultyId(Long facultyId);
}
