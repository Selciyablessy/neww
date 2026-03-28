package com.alumni.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.alumni.backend.model.Admin;
import com.alumni.backend.model.ContactQuery;
import com.alumni.backend.repository.AdminLoginRepository;
import com.alumni.backend.repository.AlumniRepository;
import com.alumni.backend.repository.ContactQueryRepository;
import com.alumni.backend.repository.FacultyRepository;
import com.alumni.backend.repository.StudentRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ContactQueryService {

    private final ContactQueryRepository contactQueryRepository;
    private final AlumniRepository alumniRepository;
    private final FacultyRepository facultyRepository;
    private final StudentRepository studentRepository;
    private final AdminLoginRepository adminLoginRepository;
    private final NotificationService notificationService;

    public ContactQuery submit(ContactQuery query) {
        boolean exists = switch (query.getRole()) {
            case "Alumni"  -> alumniRepository.findByEmail(query.getEmail()).isPresent();
            case "Faculty" -> facultyRepository.findByEmail(query.getEmail()).isPresent();
            case "Student" -> studentRepository.findByEmail(query.getEmail()).isPresent();
            case "Admin"   -> adminLoginRepository.findByEmail(query.getEmail()).isPresent();
            default        -> false;
        };

        if (!exists) throw new RuntimeException("No " + query.getRole() + " found with this email.");

        ContactQuery saved = contactQueryRepository.save(query);

        // Notify all admins
        List<Admin> admins = adminLoginRepository.findAll();
        for (Admin admin : admins) {
            notificationService.createForRole(admin.getId(), "Admin", "NEW_QUERY", 
                "New query from " + query.getName() + " (" + query.getRole() + "): " + query.getMessage());
        }

        return saved;
    }

    public List<ContactQuery> getAll() {
        return contactQueryRepository.findAll();
    }

    public List<ContactQuery> getByRole(String role) {
        return contactQueryRepository.findByRole(role);
    }
}
