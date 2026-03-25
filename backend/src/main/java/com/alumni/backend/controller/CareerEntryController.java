package com.alumni.backend.controller;

import com.alumni.backend.model.CareerEntry;
import com.alumni.backend.service.CareerEntryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/career")
@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
public class CareerEntryController {

    private final CareerEntryService service;

    @PostMapping
    public ResponseEntity<?> create(@RequestBody CareerEntry entry) {
        try { return ResponseEntity.ok(service.create(entry)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @GetMapping("/alumni/{alumniId}")
    public ResponseEntity<?> getByAlumni(@PathVariable Long alumniId) {
        return ResponseEntity.ok(service.getByAlumni(alumniId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody CareerEntry entry) {
        try { return ResponseEntity.ok(service.update(id, entry)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        try { service.delete(id); return ResponseEntity.ok("Deleted"); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }
}
