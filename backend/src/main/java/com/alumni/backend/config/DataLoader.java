package com.alumni.backend.config;

import com.alumni.backend.model.Admin;
import com.alumni.backend.repository.AdminLoginRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {

    @Autowired
    private AdminLoginRepository adminLoginRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        adminLoginRepository.findByEmail("admin@gmail.com")
            .ifPresent(existing -> adminLoginRepository.delete(existing));

        Admin admin = new Admin();
        admin.setName("Admin");
        admin.setEmail("admin@gmail.com");
        admin.setPassword(passwordEncoder.encode("Admin@123"));
        admin.setRole("Admin");
        adminLoginRepository.save(admin);
        System.out.println("✅ Admin reset: admin@gmail.com / Admin@123");
    }
}
