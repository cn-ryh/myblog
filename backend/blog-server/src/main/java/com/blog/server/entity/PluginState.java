package com.blog.server.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "plugin_states")
public class PluginState {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String pluginId;

    @Column(nullable = false, length = 200)
    private String pluginName;

    @Column(nullable = false, length = 50)
    private String version;

    @Column(nullable = false)
    private boolean enabled = false;

    @Column(length = 500)
    private String installedPath;

    @Column(nullable = false)
    private LocalDateTime installedAt;

    @Column
    private LocalDateTime lastStartedAt;

    @Column
    private LocalDateTime lastStoppedAt;

    @Column(length = 30)
    @Enumerated(EnumType.STRING)
    private PluginStatus status = PluginStatus.INSTALLED;

    @Column(columnDefinition = "TEXT")
    private String errorMessage;

    public enum PluginStatus {
        INSTALLED, ENABLED, DISABLED, FAILED, DELETED
    }

    @PrePersist
    protected void onCreate() {
        this.installedAt = LocalDateTime.now();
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

    public String getInstalledPath() { return installedPath; }
    public void setInstalledPath(String installedPath) { this.installedPath = installedPath; }

    public LocalDateTime getInstalledAt() { return installedAt; }
    public void setInstalledAt(LocalDateTime installedAt) { this.installedAt = installedAt; }

    public LocalDateTime getLastStartedAt() { return lastStartedAt; }
    public void setLastStartedAt(LocalDateTime lastStartedAt) { this.lastStartedAt = lastStartedAt; }

    public LocalDateTime getLastStoppedAt() { return lastStoppedAt; }
    public void setLastStoppedAt(LocalDateTime lastStoppedAt) { this.lastStoppedAt = lastStoppedAt; }

    public PluginStatus getStatus() { return status; }
    public void setStatus(PluginStatus status) { this.status = status; }

    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }
}
