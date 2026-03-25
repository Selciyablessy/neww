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

    @GetMapping("/{alumniId}")
    public ResponseEntity<?> getAll(@PathVariable Long alumniId) {
        return ResponseEntity.ok(service.getAll(alumniId));
    }

    @GetMapping("/{alumniId}/unread")
    public ResponseEntity<?> getUnread(@PathVariable Long alumniId) {
        return ResponseEntity.ok(service.getUnread(alumniId));
    }

    @GetMapping("/{alumniId}/count")
    public ResponseEntity<?> countUnread(@PathVariable Long alumniId) {
        return ResponseEntity.ok(Map.of("count", service.countUnread(alumniId)));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<?> markRead(@PathVariable Long id) {
        service.markRead(id);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/{alumniId}/read-all")
    public ResponseEntity<?> markAllRead(@PathVariable Long alumniId) {
        service.markAllRead(alumniId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok().build();
    }
}
