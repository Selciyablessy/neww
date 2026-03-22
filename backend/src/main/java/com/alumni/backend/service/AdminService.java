package com.alumni.backend.service;

import com.alumni.backend.model.User;
import com.alumni.backend.repository.AdminRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AdminService {

    @Autowired
    private AdminRepository adminRepository;

    public List<User> getUsersByRole(User.Role role) {
        return adminRepository.findByRoleAndStatus(role, "Approved");
    }

    public List<User> getUsersByStatus(String status) {
        return adminRepository.findByStatus(status);
    }

    public User approveUser(Long id) {
        User user = adminRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
        user.setStatus("Approved");
        return adminRepository.save(user);
    }

    public User rejectUser(Long id, String reason) {
        User user = adminRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
        user.setStatus("Rejected");
        user.setRejectionReason(reason);
        return adminRepository.save(user);
    }

    public void deleteUser(Long id) {
        adminRepository.deleteById(id);
    }

    public User updateUser(Long id, User updated) {
        User user = adminRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
        user.setName(updated.getName());
        user.setEmail(updated.getEmail());
        user.setBatch(updated.getBatch());
        return adminRepository.save(user);
    }
}
