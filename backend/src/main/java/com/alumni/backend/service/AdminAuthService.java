package com.alumni.backend.service;

import com.alumni.backend.dto.LoginRequest;
import com.alumni.backend.model.Admin;
import com.alumni.backend.repository.AdminLoginRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AdminAuthService {

    @Autowired
    private AdminLoginRepository adminLoginRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public Admin login(LoginRequest request) {
        Admin admin = adminLoginRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new RuntimeException("Admin not found"));

        if (!passwordEncoder.matches(request.getPassword(), admin.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        return admin;
    }

    public Admin createAdmin(Admin admin) {
        admin.setPassword(passwordEncoder.encode(admin.getPassword()));
        return adminLoginRepository.save(admin);
    }

    public Admin updateTheme(Long id, String theme) {
        Admin admin = adminLoginRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        admin.setTheme(theme);
        return adminLoginRepository.save(admin);
    }

    public Admin updateProfile(Long id, String name, String email) {
        Admin admin = adminLoginRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        if (name != null && !name.isBlank()) admin.setName(name);
        if (email != null && !email.isBlank()) admin.setEmail(email);
        return adminLoginRepository.save(admin);
    }

    public void changePassword(Long id, String currentPassword, String newPassword) {
        Admin admin = adminLoginRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        if (!passwordEncoder.matches(currentPassword, admin.getPassword()))
            throw new RuntimeException("Current password is incorrect");
        admin.setPassword(passwordEncoder.encode(newPassword));
        adminLoginRepository.save(admin);
    }
}
