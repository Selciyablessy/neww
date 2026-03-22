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
}
