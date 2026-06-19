package com.blog.server.dto.response;

import com.blog.server.entity.Comment;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

public class CommentResponse {

    private Long id;
    private Long postId;
    private String author;
    private String email;
    private String content;
    private Long parentId;
    private Long userId;
    private String userDisplayName;
    private String userAvatar;
    private List<CommentResponse> replies;
    private LocalDateTime createdAt;

    public static CommentResponse fromEntity(Comment comment) {
        CommentResponse r = new CommentResponse();
        r.id = comment.getId();
        r.postId = comment.getPostId();
        r.author = comment.getAuthor();
        r.email = comment.getEmail();
        r.content = comment.getContent();
        r.parentId = comment.getParentId();
        r.userId = comment.getUserId();
        if (comment.getUser() != null) {
            r.userDisplayName = comment.getUser().getDisplayName() != null
                    ? comment.getUser().getDisplayName() : comment.getUser().getUsername();
            r.userAvatar = comment.getUser().getAvatar();
        }
        if (comment.getReplies() != null && !comment.getReplies().isEmpty()) {
            r.replies = comment.getReplies().stream()
                    .map(CommentResponse::fromEntity)
                    .collect(Collectors.toList());
        }
        r.createdAt = comment.getCreatedAt();
        return r;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getPostId() { return postId; }
    public void setPostId(Long postId) { this.postId = postId; }

    public String getAuthor() { return author; }
    public void setAuthor(String author) { this.author = author; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public Long getParentId() { return parentId; }
    public void setParentId(Long parentId) { this.parentId = parentId; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getUserDisplayName() { return userDisplayName; }
    public void setUserDisplayName(String userDisplayName) { this.userDisplayName = userDisplayName; }

    public String getUserAvatar() { return userAvatar; }
    public void setUserAvatar(String userAvatar) { this.userAvatar = userAvatar; }

    public List<CommentResponse> getReplies() { return replies; }
    public void setReplies(List<CommentResponse> replies) { this.replies = replies; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
