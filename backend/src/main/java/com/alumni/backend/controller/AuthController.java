package com.alumni.backend.controller;

import com.alumni.backend.dto.LoginRequest;
import com.alumni.backend.dto.SignupRequest;
import com.alumni.backend.model.Admin;
import com.alumni.backend.model.User;
import com.alumni.backend.service.AdminAuthService;
import com.alumni.backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private AdminAuthService adminAuthService;

    @Autowired
    private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody SignupRequest request) {
        try {
            User user = userService.signup(request);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            User user = userService.login(request);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/hash")
    public String hashPassword(@RequestParam String password) {
        return passwordEncoder.encode(password);
    }

    @PostMapping("/admin-login")
    public ResponseEntity<?> adminLogin(@RequestBody LoginRequest request) {
        try {
            Admin admin = adminAuthService.login(request);
            return ResponseEntity.ok(admin);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PatchMapping("/admin/{id}/theme")
    public ResponseEntity<?> updateAdminTheme(@PathVariable Long id, @RequestBody java.util.Map<String, String> body) {
        try { return ResponseEntity.ok(adminAuthService.updateTheme(id, body.get("theme"))); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PutMapping("/admin/{id}/profile")
    public ResponseEntity<?> updateAdminProfile(@PathVariable Long id, @RequestBody java.util.Map<String, String> body) {
        try { return ResponseEntity.ok(adminAuthService.updateProfile(id, body.get("name"), body.get("email"))); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PutMapping("/admin/{id}/password")
    public ResponseEntity<?> changeAdminPassword(@PathVariable Long id, @RequestBody java.util.Map<String, String> body) {
        try {
            adminAuthService.changePassword(id, body.get("currentPassword"), body.get("newPassword"));
            return ResponseEntity.ok("Password updated successfully");
        } catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }
}
