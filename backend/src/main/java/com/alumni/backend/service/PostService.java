package com.alumni.backend.service;

import com.alumni.backend.model.Post;
import com.alumni.backend.model.PostComment;
import com.alumni.backend.repository.PostCommentRepository;
import com.alumni.backend.repository.PostRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final PostCommentRepository commentRepository;

    public Post create(Post post) {
        return postRepository.save(post);
    }

    public List<Post> getAll() {
        return postRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<Post> getByAlumni(Long alumniId) {
        return postRepository.findByAlumniIdOrderByCreatedAtDesc(alumniId);
    }

    public Post like(Long postId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));
        post.setLikes(post.getLikes() + 1);
        return postRepository.save(post);
    }

    @Transactional
    public void delete(Long postId) {
        commentRepository.deleteByPostId(postId);
        postRepository.deleteById(postId);
    }

    public Post update(Long postId, String content) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));
        post.setContent(content);
        return postRepository.save(post);
    }

    public PostComment addComment(Long postId, PostComment comment) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));
        comment.setPost(post);
        return commentRepository.save(comment);
    }

    public void deleteComment(Long commentId) {
        commentRepository.deleteById(commentId);
    }

    public PostComment likeComment(Long commentId) {
        PostComment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));
        comment.setLikes(comment.getLikes() + 1);
        return commentRepository.save(comment);
    }

    public List<PostComment> getComments(Long postId) {
        return commentRepository.findByPostIdOrderByCreatedAtAsc(postId);
    }
}
