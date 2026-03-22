package com.alumni.backend.service;

import com.alumni.backend.model.EventRegistration;
import com.alumni.backend.model.Student;
import com.alumni.backend.repository.EventRegistrationRepository;
import com.alumni.backend.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EventRegistrationService {

    @Autowired
    private EventRegistrationRepository repo;

    @Autowired
    private StudentRepository studentRepo;

    public EventRegistration register(Long eventId, Long studentId) {
        if (repo.existsByEventIdAndStudentId(eventId, studentId))
            throw new RuntimeException("Already registered");
        EventRegistration reg = new EventRegistration();
        reg.setEventId(eventId);
        reg.setStudentId(studentId);
        return repo.save(reg);
    }

    @Transactional
    public void unregister(Long eventId, Long studentId) {
        repo.deleteByEventIdAndStudentId(eventId, studentId);
    }

    public boolean isRegistered(Long eventId, Long studentId) {
        return repo.existsByEventIdAndStudentId(eventId, studentId);
    }

    public List<Long> getRegisteredEventIds(Long studentId) {
        return repo.findByStudentId(studentId).stream().map(EventRegistration::getEventId).toList();
    }

    public List<Student> getRegisteredStudents(Long eventId) {
        List<Long> studentIds = repo.findByEventId(eventId).stream().map(EventRegistration::getStudentId).toList();
        return studentRepo.findAllById(studentIds);
    }

    public long countRegistrations(Long eventId) {
        return repo.countByEventId(eventId);
    }
}
