package com.alumni.backend.service;

import com.alumni.backend.model.Alumni;
import com.alumni.backend.repository.AlumniRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AlumniService {

    @Autowired
    private AlumniRepository alumniRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public Alumni register(Alumni alumni) {
        if (alumniRepository.findByEmail(alumni.getEmail()).isPresent())
            throw new RuntimeException("Email already exists");
        alumni.setPassword(passwordEncoder.encode(alumni.getPassword()));
        return alumniRepository.save(alumni);
    }

    public Alumni login(String email, String password) {
        Alumni alumni = alumniRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("Alumni not found"));
        if (!passwordEncoder.matches(password, alumni.getPassword()))
            throw new RuntimeException("Invalid password");
        if (!"Approved".equals(alumni.getStatus()))
            throw new RuntimeException("Account not approved yet");
        return alumni;
    }

    public List<Alumni> getAll() { return alumniRepository.findAll(); }

    public List<Alumni> searchApproved(String query, String batch, String department) {
        return alumniRepository.searchApproved(
            (query == null || query.isBlank()) ? null : query,
            (batch == null || batch.isBlank()) ? null : batch,
            (department == null || department.isBlank()) ? null : department
        );
    }

    public Alumni getById(Long id) {
        return alumniRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
    }

    public List<Alumni> getByStatus(String status) { return alumniRepository.findByStatus(status); }

    public Alumni update(Long id, Alumni updated) {
        Alumni alumni = alumniRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Not found"));
        alumni.setName(updated.getName());
        alumni.setPhone(updated.getPhone());
        alumni.setDepartment(updated.getDepartment());
        alumni.setBatch(updated.getBatch());
        alumni.setJobTitle(updated.getJobTitle());
        alumni.setAbout(updated.getAbout());
        alumni.setLinkedin(updated.getLinkedin());
        alumni.setSkills(updated.getSkills());
        if (updated.getEmail() != null && !updated.getEmail().isBlank())
            alumni.setEmail(updated.getEmail());
        return alumniRepository.save(alumni);
    }

    public Alumni approve(Long id) {
        Alumni alumni = alumniRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        alumni.setStatus("Approved");
        return alumniRepository.save(alumni);
    }

    public Alumni reject(Long id, String reason) {
        Alumni alumni = alumniRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        alumni.setStatus("Rejected");
        alumni.setRejectionReason(reason);
        return alumniRepository.save(alumni);
    }

    public void delete(Long id) { alumniRepository.deleteById(id); }

    public Alumni updateTheme(Long id, String theme) {
        Alumni alumni = alumniRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        alumni.setTheme(theme);
        return alumniRepository.save(alumni);
    }
}
