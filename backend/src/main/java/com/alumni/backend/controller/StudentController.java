package com.alumni.backend.controller;

import com.alumni.backend.model.Student;
import com.alumni.backend.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/student")
@CrossOrigin(origins = "http://localhost:3000")
public class StudentController {

    @Autowired
    private StudentService studentService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Student student) {
        try { return ResponseEntity.ok(studentService.register(student)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        try { return ResponseEntity.ok(studentService.login(body.get("email"), body.get("password"))); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @GetMapping
    public ResponseEntity<?> getAll() { return ResponseEntity.ok(studentService.getAll()); }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        try { return ResponseEntity.ok(studentService.getById(id)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<?> getByStatus(@PathVariable String status) {
        return ResponseEntity.ok(studentService.getByStatus(status));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Student student) {
        try { return ResponseEntity.ok(studentService.update(id, student)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<?> approve(@PathVariable Long id) {
        try { return ResponseEntity.ok(studentService.approve(id)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<?> reject(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try { return ResponseEntity.ok(studentService.reject(id, body.get("reason"))); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        try { studentService.delete(id); return ResponseEntity.ok("Deleted"); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @GetMapping("/department/{dept}")
    public ResponseEntity<?> getByDepartment(@PathVariable String dept) {
        return ResponseEntity.ok(studentService.getByDepartment(dept));
    }

    @PatchMapping("/{id}/assign-mentor")
    public ResponseEntity<?> assignMentor(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        try {
            Long mentorId = Long.parseLong(body.get("mentorId").toString());
            String mentorName = body.get("mentorName").toString();
            return ResponseEntity.ok(studentService.assignMentor(id, mentorId, mentorName));
        } catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PatchMapping("/{id}/remove-mentor")
    public ResponseEntity<?> removeMentor(@PathVariable Long id) {
        try { studentService.removeMentor(id); return ResponseEntity.ok("Mentor removed"); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PatchMapping("/{id}/theme")
    public ResponseEntity<?> updateTheme(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try { return ResponseEntity.ok(studentService.updateTheme(id, body.get("theme"))); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }
}
