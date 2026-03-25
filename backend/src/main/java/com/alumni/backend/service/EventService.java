package com.alumni.backend.service;

import com.alumni.backend.model.Event;
import com.alumni.backend.repository.AlumniRepository;
import com.alumni.backend.repository.EventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class EventService {

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private AlumniRepository alumniRepository;

    @Autowired
    private NotificationService notificationService;

    public Event create(Event event) {
        event.setStatus(resolveStatus(event.getDate(), event.getTime()));
        Event saved = eventRepository.save(event);
        String msg = "New event: \"" + saved.getTitle() + "\" on " + saved.getDate() + " at " + saved.getLocation() + ".";
        alumniRepository.findByStatus("Approved")
            .forEach(a -> notificationService.create(a.getId(), "EVENT_CREATED", msg));
        return saved;
    }

    public List<Event> getAll() {
        List<Event> events = eventRepository.findAll();
        events.forEach(e -> {
            String newStatus = resolveStatus(e.getDate(), e.getTime());
            if (!newStatus.equals(e.getStatus())) {
                e.setStatus(newStatus);
                eventRepository.save(e);
            }
        });
        return events;
    }

    public List<Event> getByFaculty(Long facultyId) {
        return eventRepository.findByCreatedByFacultyId(facultyId);
    }

    public List<Event> getByType(String type) {
        return eventRepository.findByType(type);
    }

    public List<Event> getByStatus(String status) {
        return eventRepository.findByStatus(status);
    }

    public Event getById(Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found with id: " + id));
    }

    public Event update(Long id, Event updated) {
        Event event = getById(id);
        event.setTitle(updated.getTitle());
        event.setType(updated.getType());
        event.setDate(updated.getDate());
        event.setTime(updated.getTime());
        event.setLocation(updated.getLocation());
        event.setDescription(updated.getDescription());
        if (updated.getPosterBase64() != null && !updated.getPosterBase64().isBlank())
            event.setPosterBase64(updated.getPosterBase64());
        event.setStatus(resolveStatus(updated.getDate(), updated.getTime()));
        return eventRepository.save(event);
    }

    public void delete(Long id) {
        eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found with id: " + id));
        eventRepository.deleteById(id);
    }

    private String resolveStatus(String date, String time) {
        try {
            LocalDate d = LocalDate.parse(date);
            LocalTime t = (time != null && !time.isBlank()) ? LocalTime.parse(time) : LocalTime.of(23, 59, 59);
            return LocalDateTime.of(d, t).isAfter(LocalDateTime.now()) ? "Upcoming" : "Closed";
        } catch (Exception e) {
            return "Upcoming";
        }
    }
}
