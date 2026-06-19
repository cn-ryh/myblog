package com.blog.server.dto.response;

import com.blog.server.entity.Post;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

public class PostResponse {

    private Long id;
    private String title;
    private String slug;
    private String summary;
    private String content;
    private String contentFormat;
    private String coverImage;
    private String status;
    private CategorySummary category;
    private List<TagSummary> tags;
    private LocalDateTime publishedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static PostResponse fromEntity(Post post) {
        PostResponse r = new PostResponse();
        r.id = post.getId();
        r.title = post.getTitle();
        r.slug = post.getSlug();
        r.summary = post.getSummary();
        r.content = post.getContent();
        r.contentFormat = post.getContentFormat().name();
        r.coverImage = post.getCoverImage();
        r.status = post.getStatus().name();
        if (post.getCategory() != null) {
            r.category = new CategorySummary(post.getCategory().getId(), post.getCategory().getName(), post.getCategory().getSlug());
        }
        if (post.getTags() != null) {
            r.tags = post.getTags().stream()
                    .map(t -> new TagSummary(t.getId(), t.getName(), t.getSlug()))
                    .collect(Collectors.toList());
        }
        r.publishedAt = post.getPublishedAt();
        r.createdAt = post.getCreatedAt();
        r.updatedAt = post.getUpdatedAt();
        return r;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public String getContentFormat() { return contentFormat; }
    public void setContentFormat(String contentFormat) { this.contentFormat = contentFormat; }
    public String getCoverImage() { return coverImage; }
    public void setCoverImage(String coverImage) { this.coverImage = coverImage; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public CategorySummary getCategory() { return category; }
    public void setCategory(CategorySummary category) { this.category = category; }
    public List<TagSummary> getTags() { return tags; }
    public void setTags(List<TagSummary> tags) { this.tags = tags; }
    public LocalDateTime getPublishedAt() { return publishedAt; }
    public void setPublishedAt(LocalDateTime publishedAt) { this.publishedAt = publishedAt; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public record CategorySummary(Long id, String name, String slug) {}
    public record TagSummary(Long id, String name, String slug) {}
}
