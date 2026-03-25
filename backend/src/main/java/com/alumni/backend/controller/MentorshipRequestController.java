package com.alumni.backend.controller;

import com.alumni.backend.model.MentorshipRequest;
import com.alumni.backend.service.MentorshipRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/mentorship")
@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
public class MentorshipRequestController {

    private final MentorshipRequestService service;

    @PostMapping("/request")
    public ResponseEntity<?> send(@RequestBody MentorshipRequest request) {
        try { return ResponseEntity.ok(service.send(request)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    // Faculty forwards to alumni
    @PostMapping("/{id}/forward")
    public ResponseEntity<?> forward(@PathVariable Long id, @RequestBody Map<String, Long> body) {
        try {
            Long alumniId = body.get("alumniId");
            Long facultyId = body.get("facultyId");
            return ResponseEntity.ok(service.forwardToAlumni(id, alumniId, facultyId));
        } catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @GetMapping("/faculty/{facultyId}")
    public ResponseEntity<?> getByFaculty(@PathVariable Long facultyId) {
        return ResponseEntity.ok(service.getByFaculty(facultyId));
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/pending-faculty")
    public ResponseEntity<?> getPendingFaculty() {
        return ResponseEntity.ok(service.getPendingFaculty());
    }

    @GetMapping("/overdue")
    public ResponseEntity<?> getOverdue() {
        return ResponseEntity.ok(service.getOverdue());
    }

    @GetMapping("/alumni/{alumniId}")
    public ResponseEntity<?> getByAlumni(@PathVariable Long alumniId) {
        return ResponseEntity.ok(service.getByAlumni(alumniId));
    }

    @GetMapping("/alumni/{alumniId}/status/{status}")
    public ResponseEntity<?> getByAlumniAndStatus(@PathVariable Long alumniId, @PathVariable String status) {
        return ResponseEntity.ok(service.getByAlumniAndStatus(alumniId, status));
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<?> getByStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(service.getByStudent(studentId));
    }

    @PatchMapping("/{id}/accept")
    public ResponseEntity<?> accept(@PathVariable Long id) {
        try { return ResponseEntity.ok(service.updateStatus(id, "Accepted")); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<?> reject(@PathVariable Long id) {
        try { return ResponseEntity.ok(service.updateStatus(id, "RejectedByAlumni")); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PatchMapping("/{id}/complete")
    public ResponseEntity<?> complete(@PathVariable Long id) {
        try { return ResponseEntity.ok(service.updateStatus(id, "Completed")); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }
}
