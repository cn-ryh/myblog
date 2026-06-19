package com.blog.server.dto.response;

import com.blog.server.entity.PluginState;
import java.time.LocalDateTime;

public class PluginStateResponse {

    private Long id;
    private String pluginId;
    private String pluginName;
    private String version;
    private boolean enabled;
    private String status;
    private String errorMessage;
    private LocalDateTime installedAt;
    private LocalDateTime lastStartedAt;
    private LocalDateTime lastStoppedAt;

    public static PluginStateResponse fromEntity(PluginState state) {
        PluginStateResponse r = new PluginStateResponse();
        r.id = state.getId();
        r.pluginId = state.getPluginId();
        r.pluginName = state.getPluginName();
        r.version = state.getVersion();
        r.enabled = state.isEnabled();
        r.status = state.getStatus().name();
        r.errorMessage = state.getErrorMessage();
        r.installedAt = state.getInstalledAt();
        r.lastStartedAt = state.getLastStartedAt();
        r.lastStoppedAt = state.getLastStoppedAt();
        return r;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getPluginId() { return pluginId; }
    public void setPluginId(String pluginId) { this.pluginId = pluginId; }
    public String getPluginName() { return pluginName; }
    public void setPluginName(String pluginName) { this.pluginName = pluginName; }
    public String getVersion() { return version; }
    public void setVersion(String version) { this.version = version; }
    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }
    public LocalDateTime getInstalledAt() { return installedAt; }
    public void setInstalledAt(LocalDateTime installedAt) { this.installedAt = installedAt; }
    public LocalDateTime getLastStartedAt() { return lastStartedAt; }
    public void setLastStartedAt(LocalDateTime lastStartedAt) { this.lastStartedAt = lastStartedAt; }
    public LocalDateTime getLastStoppedAt() { return lastStoppedAt; }
    public void setLastStoppedAt(LocalDateTime lastStoppedAt) { this.lastStoppedAt = lastStoppedAt; }
}
