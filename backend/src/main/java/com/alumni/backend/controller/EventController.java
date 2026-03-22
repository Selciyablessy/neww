package com.alumni.backend.controller;

import com.alumni.backend.model.Event;
import com.alumni.backend.service.EventService;
import com.alumni.backend.service.EventRegistrationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/events")
@CrossOrigin(origins = "http://localhost:3000")
public class EventController {

    @Autowired
    private EventService eventService;

    @Autowired
    private EventRegistrationService registrationService;

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Event event) {
        try { return ResponseEntity.ok(eventService.create(event)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @GetMapping
    public ResponseEntity<?> getAll() {
        return ResponseEntity.ok(eventService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        try { return ResponseEntity.ok(eventService.getById(id)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @GetMapping("/faculty/{facultyId}")
    public ResponseEntity<?> getByFaculty(@PathVariable Long facultyId) {
        return ResponseEntity.ok(eventService.getByFaculty(facultyId));
    }

    @GetMapping("/type/{type}")
    public ResponseEntity<?> getByType(@PathVariable String type) {
        return ResponseEntity.ok(eventService.getByType(type));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<?> getByStatus(@PathVariable String status) {
        return ResponseEntity.ok(eventService.getByStatus(status));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Event event) {
        try { return ResponseEntity.ok(eventService.update(id, event)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        try { eventService.delete(id); return ResponseEntity.ok("Event deleted successfully"); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PostMapping("/{id}/register")
    public ResponseEntity<?> register(@PathVariable Long id, @RequestParam Long studentId) {
        try { return ResponseEntity.ok(registrationService.register(id, studentId)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @DeleteMapping("/{id}/register")
    public ResponseEntity<?> unregister(@PathVariable Long id, @RequestParam Long studentId) {
        try { registrationService.unregister(id, studentId); return ResponseEntity.ok("Unregistered"); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @GetMapping("/registered")
    public ResponseEntity<List<Long>> getRegisteredEventIds(@RequestParam Long studentId) {
        return ResponseEntity.ok(registrationService.getRegisteredEventIds(studentId));
    }

    @GetMapping("/{id}/registrations")
    public ResponseEntity<?> getRegistrations(@PathVariable Long id) {
        return ResponseEntity.ok(registrationService.getRegisteredStudents(id));
    }
}
