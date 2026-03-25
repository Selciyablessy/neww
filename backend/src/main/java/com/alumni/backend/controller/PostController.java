package com.alumni.backend.controller;

import com.alumni.backend.model.Post;
import com.alumni.backend.model.PostComment;
import com.alumni.backend.service.PostService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/posts")
@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Post post) {
        try { return ResponseEntity.ok(postService.create(post)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @GetMapping
    public ResponseEntity<?> getAll() {
        return ResponseEntity.ok(postService.getAll());
    }

    @GetMapping("/alumni/{alumniId}")
    public ResponseEntity<?> getByAlumni(@PathVariable Long alumniId) {
        return ResponseEntity.ok(postService.getByAlumni(alumniId));
    }

    @PatchMapping("/{id}/like")
    public ResponseEntity<?> like(@PathVariable Long id) {
        try { return ResponseEntity.ok(postService.like(id)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try { return ResponseEntity.ok(postService.update(id, body.get("content"))); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        try { postService.delete(id); return ResponseEntity.ok("Deleted"); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<?> addComment(@PathVariable Long id, @RequestBody PostComment comment) {
        try { return ResponseEntity.ok(postService.addComment(id, comment)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @GetMapping("/{id}/comments")
    public ResponseEntity<List<PostComment>> getComments(@PathVariable Long id) {
        return ResponseEntity.ok(postService.getComments(id));
    }

    @DeleteMapping("/comments/{commentId}")
    public ResponseEntity<?> deleteComment(@PathVariable Long commentId) {
        try { postService.deleteComment(commentId); return ResponseEntity.ok("Deleted"); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }

    @PatchMapping("/comments/{commentId}/like")
    public ResponseEntity<?> likeComment(@PathVariable Long commentId) {
        try { return ResponseEntity.ok(postService.likeComment(commentId)); }
        catch (Exception e) { return ResponseEntity.badRequest().body(e.getMessage()); }
    }
}
