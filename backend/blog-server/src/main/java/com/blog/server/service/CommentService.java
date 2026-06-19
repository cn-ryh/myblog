package com.blog.server.service;

import com.blog.server.dto.request.CommentRequest;
import com.blog.server.dto.response.CommentResponse;
import com.blog.server.entity.Comment;
import com.blog.server.entity.User;
import com.blog.server.exception.BadRequestException;
import com.blog.server.exception.ResourceNotFoundException;
import com.blog.server.repository.CommentRepository;
import com.blog.server.repository.PostRepository;
import com.blog.server.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final PostRepository postRepository;
    private final UserRepository userRepository;

    public CommentService(CommentRepository commentRepository,
                          PostRepository postRepository,
                          UserRepository userRepository) {
        this.commentRepository = commentRepository;
        this.postRepository = postRepository;
        this.userRepository = userRepository;
    }

    public List<CommentResponse> getCommentsByPostId(Long postId) {
        List<Comment> comments = commentRepository.findByPostIdAndParentIdIsNullOrderByCreatedAtDesc(postId);
        return comments.stream()
                .map(CommentResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public long getCommentCountByPostId(Long postId) {
        return commentRepository.countByPostId(postId);
    }

    public long getTotalComments() {
        return commentRepository.count();
    }

    @Transactional
    public CommentResponse createComment(CommentRequest request) {
        return createComment(request, null);
    }

    @Transactional
    public CommentResponse createComment(CommentRequest request, Long userId) {
        if (!postRepository.existsById(request.getPostId())) {
            throw new ResourceNotFoundException("Post", request.getPostId());
        }

        if (request.getParentId() != null && !commentRepository.existsById(request.getParentId())) {
            throw new ResourceNotFoundException("Comment", request.getParentId());
        }

        Comment comment = new Comment();
        comment.setPostId(request.getPostId());
        comment.setContent(request.getContent());
        comment.setParentId(request.getParentId());

        if (userId != null) {
            // Authenticated user comment
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User", userId));
            comment.setUserId(userId);
            comment.setAuthor(user.getDisplayName() != null ? user.getDisplayName() : user.getUsername());
            comment.setEmail(user.getEmail());
        } else {
            // Anonymous comment
            if (request.getAuthor() == null || request.getAuthor().isBlank()) {
                throw new BadRequestException("Author name is required for anonymous comments");
            }
            comment.setAuthor(request.getAuthor());
            comment.setEmail(request.getEmail());
        }

        comment = commentRepository.save(comment);
        return CommentResponse.fromEntity(comment);
    }

    // Admin: list all comments with pagination
    public Page<CommentResponse> getAllComments(int page, int size) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return commentRepository.findAll(pageable).map(CommentResponse::fromEntity);
    }

    // Get comments by a specific user
    public Page<CommentResponse> getCommentsByUserId(Long userId, int page, int size) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return commentRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .map(CommentResponse::fromEntity);
    }

    // Admin: delete a comment
    @Transactional
    public void deleteComment(Long id) {
        if (!commentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Comment", id);
        }
        commentRepository.deleteById(id);
    }
}
