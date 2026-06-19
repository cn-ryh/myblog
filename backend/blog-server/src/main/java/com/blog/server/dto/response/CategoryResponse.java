package com.blog.server.dto.response;

import com.blog.server.entity.Category;
import java.time.LocalDateTime;

public class CategoryResponse {

    private Long id;
    private String name;
    private String slug;
    private String description;
    private int sortOrder;
    private LocalDateTime createdAt;

    public static CategoryResponse fromEntity(Category category) {
        CategoryResponse r = new CategoryResponse();
        r.id = category.getId();
        r.name = category.getName();
        r.slug = category.getSlug();
        r.description = category.getDescription();
        r.sortOrder = category.getSortOrder();
        r.createdAt = category.getCreatedAt();
        return r;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
