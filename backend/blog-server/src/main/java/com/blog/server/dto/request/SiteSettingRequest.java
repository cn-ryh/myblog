package com.blog.server.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class SiteSettingRequest {

    @NotBlank(message = "Key is required")
    @Pattern(regexp = "^[a-z][a-z0-9_]{1,64}$", message = "Key must start with a letter and contain only lowercase letters, numbers, and underscores (max 64 chars)")
    private String key;

    @NotBlank(message = "Value is required")
    private String valueJson;

    public String getKey() { return key; }
    public void setKey(String key) { this.key = key; }

    public String getValueJson() { return valueJson; }
    public void setValueJson(String valueJson) { this.valueJson = valueJson; }
}
