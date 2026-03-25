package com.alumni.backend.repository;

import com.alumni.backend.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByEmail(String email);
    List<Student> findByStatus(String status);
    Optional<Student> findByRegisterNumber(String registerNumber);
    List<Student> findByDepartment(String department);
    List<Student> findByMentorId(Long mentorId);
}
