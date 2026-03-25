package com.alumni.backend.controller;

import com.alumni.backend.model.MentorshipSession;
import com.alumni.backend.service.MentorshipSessionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/mentorship-sessions")
@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
public class MentorshipSessionController {

    private final MentorshipSessionService service;

    @PostMapping
    public ResponseEntity<?> schedule(@RequestBody MentorshipSession session) {
        try { return ResponseEntity.ok(service.schedule(session)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<?> getByStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(service.getByStudent(studentId));
    }

    @GetMapping("/alumni/{alumniId}")
    public ResponseEntity<?> getByAlumni(@PathVariable Long alumniId) {
        return ResponseEntity.ok(service.getByAlumni(alumniId));
    }

    @GetMapping("/request/{requestId}")
    public ResponseEntity<?> getByRequest(@PathVariable Long requestId) {
        return ResponseEntity.ok(service.getByRequest(requestId));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestParam String status) {
        try { return ResponseEntity.ok(service.updateStatus(id, status)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PatchMapping("/{id}/notes")
    public ResponseEntity<?> updateNotes(@PathVariable Long id, @RequestBody java.util.Map<String, String> body) {
        try { return ResponseEntity.ok(service.updateNotes(id, body.get("notes"))); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }
}
