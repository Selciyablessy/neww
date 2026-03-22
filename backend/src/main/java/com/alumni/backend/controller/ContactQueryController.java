package com.alumni.backend.controller;

import com.alumni.backend.model.ContactQuery;
import com.alumni.backend.service.ContactQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/contact")
@RequiredArgsConstructor
public class ContactQueryController {

    private final ContactQueryService contactQueryService;

    @PostMapping("/submit")
    public ResponseEntity<?> submit(@RequestBody ContactQuery query) {
        try {
            return ResponseEntity.ok(contactQueryService.submit(query));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/all")
    public List<ContactQuery> getAll() {
        return contactQueryService.getAll();
    }

    @GetMapping("/role/{role}")
    public List<ContactQuery> getByRole(@PathVariable String role) {
        return contactQueryService.getByRole(role);
    }
}
