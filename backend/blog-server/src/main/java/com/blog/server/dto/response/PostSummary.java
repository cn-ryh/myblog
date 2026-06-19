package com.blog.server.dto.response;

import com.blog.server.entity.Post;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

public class PostSummary {

    private Long id;
    private String title;
    private String slug;
    private String summary;
    private String coverImage;
    private String status;
    private PostResponse.CategorySummary category;
    private List<PostResponse.TagSummary> tags;
    private LocalDateTime publishedAt;
    private LocalDateTime createdAt;

    public static PostSummary fromEntity(Post post) {
        PostSummary s = new PostSummary();
        s.id = post.getId();
        s.title = post.getTitle();
        s.slug = post.getSlug();
        s.summary = post.getSummary();
        s.coverImage = post.getCoverImage();
        s.status = post.getStatus().name();
        if (post.getCategory() != null) {
            s.category = new PostResponse.CategorySummary(post.getCategory().getId(), post.getCategory().getName(), post.getCategory().getSlug());
        }
        if (post.getTags() != null) {
            s.tags = post.getTags().stream()
                    .map(t -> new PostResponse.TagSummary(t.getId(), t.getName(), t.getSlug()))
                    .collect(Collectors.toList());
        }
        s.publishedAt = post.getPublishedAt();
        s.createdAt = post.getCreatedAt();
        return s;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getCoverImage() { return coverImage; }
    public void setCoverImage(String coverImage) { this.coverImage = coverImage; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public PostResponse.CategorySummary getCategory() { return category; }
    public void setCategory(PostResponse.CategorySummary category) { this.category = category; }
    public List<PostResponse.TagSummary> getTags() { return tags; }
    public void setTags(List<PostResponse.TagSummary> tags) { this.tags = tags; }
    public LocalDateTime getPublishedAt() { return publishedAt; }
    public void setPublishedAt(LocalDateTime publishedAt) { this.publishedAt = publishedAt; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
