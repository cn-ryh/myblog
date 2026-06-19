package com.blog.server.dto.response;

import com.blog.server.entity.FriendLink;
import java.time.LocalDateTime;

public class FriendLinkResponse {

    private Long id;
    private String name;
    private String url;
    private String avatar;
    private String description;
    private int sortOrder;
    private LocalDateTime createdAt;

    public static FriendLinkResponse fromEntity(FriendLink link) {
        FriendLinkResponse r = new FriendLinkResponse();
        r.id = link.getId();
        r.name = link.getName();
        r.url = link.getUrl();
        r.avatar = link.getAvatar();
        r.description = link.getDescription();
        r.sortOrder = link.getSortOrder();
        r.createdAt = link.getCreatedAt();
        return r;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }

    public String getAvatar() { return avatar; }
    public void setAvatar(String avatar) { this.avatar = avatar; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
