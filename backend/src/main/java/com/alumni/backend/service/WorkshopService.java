package com.alumni.backend.service;

import com.alumni.backend.model.Workshop;
import com.alumni.backend.model.WorkshopRegistration;
import com.alumni.backend.repository.WorkshopRegistrationRepository;
import com.alumni.backend.repository.WorkshopRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class WorkshopService {

    @Autowired private WorkshopRepository repo;
    @Autowired private WorkshopRegistrationRepository regRepo;

    // Step 1: Faculty creates workshop
    public Workshop create(Workshop w) { return repo.save(w); }

    public List<Workshop> getAll() { return repo.findAll(); }
    public List<Workshop> getByFaculty(Long id) { return repo.findByFacultyId(id); }
    public List<Workshop> getByAlumni(Long id) { return repo.findByAlumniId(id); }
    public List<Workshop> getPublished() { return repo.findByWorkshopStatus("Published"); }
    public List<Workshop> getProposals() { return repo.findByProposedByAlumniTrue(); }

    public Workshop getById(Long id) {
        return repo.findById(id).orElseThrow(() -> new RuntimeException("Workshop not found"));
    }

    // Alumni proposes a workshop
    public Workshop propose(Workshop w) {
        w.setProposedByAlumni(true);
        w.setAlumniStatus("Proposed");
        w.setWorkshopStatus("Draft");
        return repo.save(w);
    }

    // Faculty approves proposal
    public Workshop approveProposal(Long id, Long facultyId, String facultyName) {
        Workshop w = getById(id);
        w.setAlumniStatus("Accepted");
        w.setFacultyId(facultyId);
        w.setFacultyName(facultyName);
        return repo.save(w);
    }

    // Faculty rejects proposal
    public Workshop rejectProposal(Long id) {
        Workshop w = getById(id);
        w.setAlumniStatus("Declined");
        return repo.save(w);
    }

    // Step 2: Alumni accepts/declines invite
    public Workshop updateAlumniStatus(Long id, String status, String note) {
        Workshop w = getById(id);
        w.setAlumniStatus(status);
        if (note != null) w.setAlumniPreparationNote(note);
        return repo.save(w);
    }

    // Step 3: Faculty publishes
    public Workshop publish(Long id, String meetLink) {
        Workshop w = getById(id);
        w.setWorkshopStatus("Published");
        if (meetLink != null) w.setMeetLink(meetLink);
        return repo.save(w);
    }

    // Step 4: Student registers
    public WorkshopRegistration register(Long workshopId, WorkshopRegistration reg) {
        if (regRepo.findByWorkshopIdAndStudentId(workshopId, reg.getStudentId()).isPresent())
            throw new RuntimeException("Already registered");
        reg.setWorkshopId(workshopId);
        return regRepo.save(reg);
    }

    public void unregister(Long workshopId, Long studentId) {
        regRepo.findByWorkshopIdAndStudentId(workshopId, studentId)
               .ifPresent(regRepo::delete);
    }

    public List<WorkshopRegistration> getRegistrations(Long workshopId) {
        return regRepo.findByWorkshopId(workshopId);
    }

    public List<WorkshopRegistration> getStudentRegistrations(Long studentId) {
        return regRepo.findByStudentId(studentId);
    }

    public boolean isRegistered(Long workshopId, Long studentId) {
        return regRepo.findByWorkshopIdAndStudentId(workshopId, studentId).isPresent();
    }

    // Step 5: Shortlist student
    public WorkshopRegistration shortlist(Long regId, Boolean shortlisted) {
        WorkshopRegistration r = regRepo.findById(regId)
            .orElseThrow(() -> new RuntimeException("Registration not found"));
        r.setShortlisted(shortlisted);
        return regRepo.save(r);
    }

    // Step 6: Mark workshop ongoing/completed
    public Workshop updateStatus(Long id, String status) {
        Workshop w = getById(id);
        w.setWorkshopStatus(status);
        return repo.save(w);
    }

    // Step 7: Student submits task
    public WorkshopRegistration submitTask(Long workshopId, Long studentId, String taskContent) {
        WorkshopRegistration r = regRepo.findByWorkshopIdAndStudentId(workshopId, studentId)
            .orElseThrow(() -> new RuntimeException("Registration not found"));
        r.setTaskSubmitted(true);
        r.setTaskContent(taskContent);
        return regRepo.save(r);
    }

    // Step 8: Enable feedback + student submits feedback
    public Workshop enableFeedback(Long id) {
        Workshop w = getById(id);
        w.setFeedbackEnabled(true);
        return repo.save(w);
    }

    public WorkshopRegistration submitFeedback(Long workshopId, Long studentId, int rating, String text) {
        WorkshopRegistration r = regRepo.findByWorkshopIdAndStudentId(workshopId, studentId)
            .orElseThrow(() -> new RuntimeException("Registration not found"));
        r.setFeedbackSubmitted(true);
        r.setFeedbackRating(rating);
        r.setFeedbackText(text);
        return regRepo.save(r);
    }

    // Step 9: Issue certificates
    public Workshop issueCertificates(Long id) {
        Workshop w = getById(id);
        w.setCertificatesIssued(true);
        List<WorkshopRegistration> regs = regRepo.findByWorkshopId(id);
        regs.forEach(r -> r.setCertificateIssued(true));
        regRepo.saveAll(regs);
        return repo.save(w);
    }

    // Step 10: Alumni posts resources
    public Workshop postResources(Long id, String resources) {
        Workshop w = getById(id);
        w.setResources(resources);
        return repo.save(w);
    }

    // Faculty sets meet link separately
    public Workshop setMeetLink(Long id, String meetLink) {
        Workshop w = getById(id);
        w.setMeetLink(meetLink);
        return repo.save(w);
    }

    public void delete(Long id) { repo.deleteById(id); }
}
