package com.blog.server.dto.request;

import jakarta.validation.constraints.NotBlank;

public class PluginConfigRequest {

    @NotBlank(message = "Config JSON is required")
    private String configJson;

    public String getConfigJson() { return configJson; }
    public void setConfigJson(String configJson) { this.configJson = configJson; }
}
