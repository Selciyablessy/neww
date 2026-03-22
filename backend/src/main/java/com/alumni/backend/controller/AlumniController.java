package com.alumni.backend.controller;

import com.alumni.backend.model.Alumni;
import com.alumni.backend.service.AlumniService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/alumni")
@CrossOrigin(origins = "http://localhost:3000")
public class AlumniController {

    @Autowired
    private AlumniService alumniService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Alumni alumni) {
        try { return ResponseEntity.ok(alumniService.register(alumni)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        try { return ResponseEntity.ok(alumniService.login(body.get("email"), body.get("password"))); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @GetMapping
    public ResponseEntity<?> getAll() { return ResponseEntity.ok(alumniService.getAll()); }

    @GetMapping("/status/{status}")
    public ResponseEntity<?> getByStatus(@PathVariable String status) {
        return ResponseEntity.ok(alumniService.getByStatus(status));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Alumni alumni) {
        try { return ResponseEntity.ok(alumniService.update(id, alumni)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<?> approve(@PathVariable Long id) {
        try { return ResponseEntity.ok(alumniService.approve(id)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<?> reject(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try { return ResponseEntity.ok(alumniService.reject(id, body.get("reason"))); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        try { alumniService.delete(id); return ResponseEntity.ok("Deleted"); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PatchMapping("/{id}/theme")
    public ResponseEntity<?> updateTheme(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try { return ResponseEntity.ok(alumniService.updateTheme(id, body.get("theme"))); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }
}
