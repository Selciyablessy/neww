package com.alumni.backend.repository;

import com.alumni.backend.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findByAdminIdAndUserIdAndUserRoleOrderBySentAtAsc(Long adminId, Long userId, String userRole);
    List<ChatMessage> findByFacultyIdAndUserIdAndUserRoleOrderBySentAtAsc(Long facultyId, Long userId, String userRole);
    List<ChatMessage> findByAlumniIdAndUserIdAndUserRoleOrderBySentAtAsc(Long alumniId, Long userId, String userRole);
    List<ChatMessage> findByStudentIdAndUserIdAndUserRoleOrderBySentAtAsc(Long studentId, Long userId, String userRole);

    long countByAdminIdAndReadFalseAndSenderTypeNot(Long adminId, String senderType);
    long countByFacultyIdAndReadFalseAndSenderTypeNot(Long facultyId, String senderType);
    long countByAlumniIdAndReadFalseAndSenderTypeNot(Long alumniId, String senderType);
    long countByStudentIdAndReadFalseAndSenderTypeNot(Long studentId, String senderType);

    interface UnreadCount {
        String getUserRole();
        Long getUserId();
        Long getCount();
    }

    @Query("SELECT cm.userRole AS userRole, cm.userId AS userId, COUNT(cm) AS count " +
           "FROM ChatMessage cm " +
           "WHERE cm.adminId = :adminId AND cm.read = false AND cm.senderType <> :senderType " +
           "GROUP BY cm.userRole, cm.userId")
    List<UnreadCount> findUnreadByAdminIdGrouped(@Param("adminId") Long adminId, @Param("senderType") String senderType);

    @Query("SELECT cm.userRole AS userRole, cm.userId AS userId, COUNT(cm) AS count " +
           "FROM ChatMessage cm " +
           "WHERE cm.facultyId = :facultyId AND cm.read = false AND cm.senderType <> :senderType " +
           "GROUP BY cm.userRole, cm.userId")
    List<UnreadCount> findUnreadByFacultyIdGrouped(@Param("facultyId") Long facultyId, @Param("senderType") String senderType);

    @Query("SELECT cm.userRole AS userRole, cm.userId AS userId, COUNT(cm) AS count " +
           "FROM ChatMessage cm " +
           "WHERE cm.alumniId = :alumniId AND cm.read = false AND cm.senderType <> :senderType " +
           "GROUP BY cm.userRole, cm.userId")
    List<UnreadCount> findUnreadByAlumniIdGrouped(@Param("alumniId") Long alumniId, @Param("senderType") String senderType);

    @Query("SELECT cm.userRole AS userRole, cm.userId AS userId, COUNT(cm) AS count " +
           "FROM ChatMessage cm " +
           "WHERE cm.studentId = :studentId AND cm.read = false AND cm.senderType <> :senderType " +
           "GROUP BY cm.userRole, cm.userId")
    List<UnreadCount> findUnreadByStudentIdGrouped(@Param("studentId") Long studentId, @Param("senderType") String senderType);

    @Modifying
    @Transactional
    @Query("UPDATE ChatMessage cm SET cm.read = true " +
           "WHERE cm.adminId = :adminId AND cm.userId = :userId AND cm.userRole = :otherRole AND cm.senderType <> :senderType")
    int markAdminConversationRead(@Param("adminId") Long adminId, @Param("userId") Long userId, @Param("otherRole") String otherRole, @Param("senderType") String senderType);

    @Modifying
    @Transactional
    @Query("UPDATE ChatMessage cm SET cm.read = true " +
           "WHERE cm.facultyId = :facultyId AND cm.userId = :userId AND cm.userRole = :otherRole AND cm.senderType <> :senderType")
    int markFacultyConversationRead(@Param("facultyId") Long facultyId, @Param("userId") Long userId, @Param("otherRole") String otherRole, @Param("senderType") String senderType);

    @Modifying
    @Transactional
    @Query("UPDATE ChatMessage cm SET cm.read = true " +
           "WHERE cm.alumniId = :alumniId AND cm.userId = :userId AND cm.userRole = :otherRole AND cm.senderType <> :senderType")
    int markAlumniConversationRead(@Param("alumniId") Long alumniId, @Param("userId") Long userId, @Param("otherRole") String otherRole, @Param("senderType") String senderType);

    @Modifying
    @Transactional
    @Query("UPDATE ChatMessage cm SET cm.read = true " +
           "WHERE cm.studentId = :studentId AND cm.userId = :userId AND cm.userRole = :otherRole AND cm.senderType <> :senderType")
    int markStudentConversationRead(@Param("studentId") Long studentId, @Param("userId") Long userId, @Param("otherRole") String otherRole, @Param("senderType") String senderType);
}

