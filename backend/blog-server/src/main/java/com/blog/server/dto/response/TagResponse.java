package com.blog.server.dto.response;

import com.blog.server.entity.Tag;
import java.time.LocalDateTime;

public class TagResponse {

    private Long id;
    private String name;
    private String slug;
    private LocalDateTime createdAt;

    public static TagResponse fromEntity(Tag tag) {
        TagResponse r = new TagResponse();
        r.id = tag.getId();
        r.name = tag.getName();
        r.slug = tag.getSlug();
        r.createdAt = tag.getCreatedAt();
        return r;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
