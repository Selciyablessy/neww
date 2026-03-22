package com.alumni.backend.service;

import com.alumni.backend.model.ContactQuery;
import com.alumni.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ContactQueryService {

    private final ContactQueryRepository contactQueryRepository;
    private final AlumniRepository alumniRepository;
    private final FacultyRepository facultyRepository;
    private final StudentRepository studentRepository;
    private final AdminLoginRepository adminLoginRepository;

    public ContactQuery submit(ContactQuery query) {
        boolean exists = switch (query.getRole()) {
            case "Alumni"  -> alumniRepository.findByEmail(query.getEmail()).isPresent();
            case "Faculty" -> facultyRepository.findByEmail(query.getEmail()).isPresent();
            case "Student" -> studentRepository.findByEmail(query.getEmail()).isPresent();
            case "Admin"   -> adminLoginRepository.findByEmail(query.getEmail()).isPresent();
            default        -> false;
        };

        if (!exists) throw new RuntimeException("No " + query.getRole() + " found with this email.");

        return contactQueryRepository.save(query);
    }

    public List<ContactQuery> getAll() {
        return contactQueryRepository.findAll();
    }

    public List<ContactQuery> getByRole(String role) {
        return contactQueryRepository.findByRole(role);
    }
}
