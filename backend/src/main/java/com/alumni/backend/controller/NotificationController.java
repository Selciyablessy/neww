package com.alumni.backend.controller;

import com.alumni.backend.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService service;

    @GetMapping("/{userId}")
    public ResponseEntity<?> getAll(@PathVariable Long userId,
                                    @RequestParam(defaultValue = "Alumni") String role) {
        return ResponseEntity.ok(service.getAllForRole(userId, role));
    }

    @GetMapping("/{userId}/count")
    public ResponseEntity<?> countUnread(@PathVariable Long userId,
                                         @RequestParam(defaultValue = "Alumni") String role) {
        return ResponseEntity.ok(Map.of("count", service.countUnreadForRole(userId, role)));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<?> markRead(@PathVariable Long id) {
        service.markRead(id);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/{userId}/read-all")
    public ResponseEntity<?> markAllRead(@PathVariable Long userId,
                                         @RequestParam(defaultValue = "Alumni") String role) {
        service.markAllReadForRole(userId, role);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id, @RequestParam Long userId) {
        service.deleteForUser(id, userId);
        return ResponseEntity.ok().build();
    }
}
