package com.blog.server.dto.response;

import com.blog.server.entity.SiteSetting;
import java.time.LocalDateTime;

public class SiteSettingResponse {

    private Long id;
    private String key;
    private String valueJson;
    private LocalDateTime updatedAt;

    public static SiteSettingResponse fromEntity(SiteSetting setting) {
        SiteSettingResponse r = new SiteSettingResponse();
        r.id = setting.getId();
        r.key = setting.getSettingKey();
        r.valueJson = setting.getValueJson();
        r.updatedAt = setting.getUpdatedAt();
        return r;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getKey() { return key; }
    public void setKey(String key) { this.key = key; }

    public String getValueJson() { return valueJson; }
    public void setValueJson(String valueJson) { this.valueJson = valueJson; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
