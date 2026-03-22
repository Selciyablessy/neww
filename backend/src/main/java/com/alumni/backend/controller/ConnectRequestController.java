package com.alumni.backend.controller;

import com.alumni.backend.model.ConnectRequest;
import com.alumni.backend.service.ConnectRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/connect")
@RequiredArgsConstructor
public class ConnectRequestController {

    private final ConnectRequestService service;

    @PostMapping("/send")
    public ConnectRequest send(@RequestBody Map<String, Long> body) {
        return service.send(body.get("facultyId"), body.get("alumniId"));
    }

    @GetMapping("/status")
    public ConnectRequest getStatus(@RequestParam Long facultyId, @RequestParam Long alumniId) {
        return service.getStatus(facultyId, alumniId);
    }

    @GetMapping("/pending")
    public List<ConnectRequest> getPending(@RequestParam Long alumniId) {
        return service.getPending(alumniId);
    }

    @GetMapping("/accepted")
    public List<ConnectRequest> getAccepted(@RequestParam Long alumniId) {
        return service.getAccepted(alumniId);
    }

    @GetMapping("/all")
    public List<ConnectRequest> getAll() {
        return service.getAll();
    }

    @PatchMapping("/{id}/accept")
    public ConnectRequest accept(@PathVariable Long id) {
        return service.updateStatus(id, "ACCEPTED");
    }

    @PatchMapping("/{id}/reject")
    public ConnectRequest reject(@PathVariable Long id) {
        return service.updateStatus(id, "REJECTED");
    }
}
