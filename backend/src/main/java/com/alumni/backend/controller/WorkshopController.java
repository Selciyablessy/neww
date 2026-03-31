package com.alumni.backend.controller;

import com.alumni.backend.model.Workshop;
import com.alumni.backend.model.WorkshopRegistration;
import com.alumni.backend.service.NotificationService;
import com.alumni.backend.service.WorkshopService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/workshops")
@CrossOrigin(origins = "*")
public class WorkshopController {

    @Autowired private WorkshopService service;
    @Autowired private NotificationService notifService;

    // Step 1: Faculty creates + invites alumni
    @PostMapping
    public ResponseEntity<Workshop> create(@RequestBody Workshop w) {
        Workshop saved = service.create(w);
        try {
            if (saved.getAlumniId() != null)
                notifService.create(saved.getAlumniId(), "WORKSHOP_INVITE",
                    "You have been invited to conduct a workshop: \"" + saved.getTitle() + "\" by " + saved.getFacultyName());
        } catch (Exception ignored) {}
        return ResponseEntity.ok(saved);
    }

    @GetMapping
    public ResponseEntity<List<Workshop>> getAll() { return ResponseEntity.ok(service.getAll()); }

    @GetMapping("/published")
    public ResponseEntity<List<Workshop>> getPublished() { return ResponseEntity.ok(service.getPublished()); }

    @GetMapping("/proposals")
    public ResponseEntity<List<Workshop>> getProposals() { return ResponseEntity.ok(service.getProposals()); }

    // Alumni proposes a workshop
    @PostMapping("/propose")
    public ResponseEntity<Workshop> propose(@RequestBody Workshop w) {
        Workshop saved = service.propose(w);
        try {
            // Notify all faculty — for now notify by broadcasting; here we just save
            // Faculty will see it in their proposals tab
        } catch (Exception ignored) {}
        return ResponseEntity.ok(saved);
    }

    // Faculty approves proposal
    @PatchMapping("/{id}/approve-proposal")
    public ResponseEntity<Workshop> approveProposal(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Long facultyId = parseLong(body.get("facultyId"));
        String facultyName = body.get("facultyName") != null ? body.get("facultyName").toString() : "";
        Workshop updated = service.approveProposal(id, facultyId, facultyName);
        try {
            if (updated.getAlumniId() != null)
                notifService.create(updated.getAlumniId(), "WORKSHOP_PROPOSAL_APPROVED",
                    "Your workshop proposal \"" + updated.getTitle() + "\" has been approved by " + facultyName + "!");
        } catch (Exception ignored) {}
        return ResponseEntity.ok(updated);
    }

    // Faculty rejects proposal
    @PatchMapping("/{id}/reject-proposal")
    public ResponseEntity<Workshop> rejectProposal(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Workshop updated = service.rejectProposal(id);
        try {
            if (updated.getAlumniId() != null)
                notifService.create(updated.getAlumniId(), "WORKSHOP_PROPOSAL_REJECTED",
                    "Your workshop proposal \"" + updated.getTitle() + "\" was not approved.");
        } catch (Exception ignored) {}
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/faculty/{facultyId}")
    public ResponseEntity<List<Workshop>> getByFaculty(@PathVariable Long facultyId) {
        return ResponseEntity.ok(service.getByFaculty(facultyId));
    }

    @GetMapping("/alumni/{alumniId}")
    public ResponseEntity<List<Workshop>> getByAlumni(@PathVariable Long alumniId) {
        return ResponseEntity.ok(service.getByAlumni(alumniId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Workshop> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok().build();
    }

    // Step 2: Alumni accepts/declines
    @PatchMapping("/{id}/alumni-response")
    public ResponseEntity<Workshop> alumniResponse(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Workshop updated = service.updateAlumniStatus(id, body.get("status"), body.get("note"));
        try {
            if (updated.getFacultyId() != null)
                notifService.createForRole(updated.getFacultyId(), "Faculty", "WORKSHOP_ALUMNI_RESPONSE",
                    updated.getAlumniName() + " has " + body.get("status").toLowerCase() + " the workshop invite for \"" + updated.getTitle() + "\"");
        } catch (Exception ignored) {}
        return ResponseEntity.ok(updated);
    }

    // Step 3: Faculty publishes
    @PatchMapping("/{id}/publish")
    public ResponseEntity<Workshop> publish(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(service.publish(id, body.get("meetLink")));
    }

    // Step 4: Student registers
    @PostMapping("/{workshopId}/register")
    public ResponseEntity<?> register(@PathVariable Long workshopId, @RequestBody WorkshopRegistration reg) {
        try {
            WorkshopRegistration saved = service.register(workshopId, reg);
            try {
                Workshop w = service.getById(workshopId);
                if (w.getFacultyId() != null)
                    notifService.createForRole(w.getFacultyId(), "Faculty", "WORKSHOP_REGISTRATION",
                        reg.getStudentName() + " registered for \"" + w.getTitle() + "\"");
            } catch (Exception ignored) {}
            return ResponseEntity.ok(saved);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{workshopId}/register/{studentId}")
    public ResponseEntity<Void> unregister(@PathVariable Long workshopId, @PathVariable Long studentId) {
        service.unregister(workshopId, studentId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{workshopId}/registrations")
    public ResponseEntity<List<WorkshopRegistration>> getRegistrations(@PathVariable Long workshopId) {
        return ResponseEntity.ok(service.getRegistrations(workshopId));
    }

    @GetMapping("/student/{studentId}/registrations")
    public ResponseEntity<List<WorkshopRegistration>> getStudentRegistrations(@PathVariable Long studentId) {
        return ResponseEntity.ok(service.getStudentRegistrations(studentId));
    }

    @GetMapping("/{workshopId}/is-registered/{studentId}")
    public ResponseEntity<Boolean> isRegistered(@PathVariable Long workshopId, @PathVariable Long studentId) {
        return ResponseEntity.ok(service.isRegistered(workshopId, studentId));
    }

    // Step 5: Shortlist
    @PatchMapping("/registrations/{regId}/shortlist")
    public ResponseEntity<WorkshopRegistration> shortlist(@PathVariable Long regId, @RequestBody Map<String, Boolean> body) {
        WorkshopRegistration updated = service.shortlist(regId, body.get("shortlisted"));
        try {
            notifService.createForRole(updated.getStudentId(), "Student", "WORKSHOP_SHORTLISTED",
                updated.getShortlisted()
                    ? "You have been shortlisted for the workshop!"
                    : "Your shortlist status has been updated.");
        } catch (Exception ignored) {}
        return ResponseEntity.ok(updated);
    }

    // Step 6: Update workshop status (Ongoing / Completed)
    @PatchMapping("/{id}/status")
    public ResponseEntity<Workshop> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(service.updateStatus(id, body.get("status")));
    }

    // Step 7: Student submits task
    @PostMapping("/{workshopId}/task/{studentId}")
    public ResponseEntity<WorkshopRegistration> submitTask(@PathVariable Long workshopId,
                                                            @PathVariable Long studentId,
                                                            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(service.submitTask(workshopId, studentId, body.get("taskContent")));
    }

    // Step 8: Enable feedback + submit feedback
    @PatchMapping("/{id}/enable-feedback")
    public ResponseEntity<Workshop> enableFeedback(@PathVariable Long id) {
        return ResponseEntity.ok(service.enableFeedback(id));
    }

    @PostMapping("/{workshopId}/feedback/{studentId}")
    public ResponseEntity<WorkshopRegistration> submitFeedback(@PathVariable Long workshopId,
                                                                @PathVariable Long studentId,
                                                                @RequestBody Map<String, Object> body) {
        int rating = parseInt(body.get("rating"), 0);
        String text = body.get("text") != null ? body.get("text").toString() : "";
        return ResponseEntity.ok(service.submitFeedback(workshopId, studentId, rating, text));
    }

    private int parseInt(Object o, int defaultValue) {
        if (o == null) return defaultValue;
        try {
            return Integer.parseInt(o.toString());
        } catch (NumberFormatException e) {
            return defaultValue;
        }
    }

    // Step 9: Issue certificates
    @PatchMapping("/{id}/issue-certificates")
    public ResponseEntity<Workshop> issueCertificates(@PathVariable Long id) {
        return ResponseEntity.ok(service.issueCertificates(id));
    }

    private Long parseLong(Object o) {
        if (o == null) return null;
        if (o instanceof Number n) {
            return n.longValue();
        }
        if (o instanceof String s && !s.isBlank()) {
            try {
                return Long.parseLong(s);
            } catch (NumberFormatException ignored) {
                return null;
            }
        }
        return null;
    }

    // Faculty sets meet link
    @PatchMapping("/{id}/meet-link")
    public ResponseEntity<Workshop> setMeetLink(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Workshop updated = service.setMeetLink(id, body.get("meetLink"));
        try {
            // Notify registered students
            service.getRegistrations(id).forEach(r -> {
                try {
                    notifService.createForRole(r.getStudentId(), "Student", "WORKSHOP_MEET_LINK",
                        "Meeting link is now available for \"" + updated.getTitle() + "\". Check your workshops page.");
                } catch (Exception ignored) {}
            });
            // Notify alumni
            if (updated.getAlumniId() != null)
                notifService.create(updated.getAlumniId(), "WORKSHOP_MEET_LINK",
                    "Meeting link has been set for \"" + updated.getTitle() + "\".");
        } catch (Exception ignored) {}
        return ResponseEntity.ok(updated);
    }

    // Step 10: Alumni posts resources
    @PatchMapping("/{id}/resources")
    public ResponseEntity<Workshop> postResources(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Workshop updated = service.postResources(id, body.get("resources"));
        try {
            List<WorkshopRegistration> regs = service.getRegistrations(id);
            regs.forEach(r -> {
                try {
                    notifService.createForRole(r.getStudentId(), "Student", "WORKSHOP_RESOURCES",
                        "Post-workshop resources are now available for \"" + updated.getTitle() + "\". Check your workshops page.");
                } catch (Exception ignored) {}
            });
        } catch (Exception ignored) {}
        return ResponseEntity.ok(updated);
    }
}
