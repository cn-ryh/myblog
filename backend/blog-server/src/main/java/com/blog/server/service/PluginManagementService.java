package com.blog.server.service;

import com.blog.plugin.api.AdminMenuExtension;
import com.blog.plugin.api.PublicWidgetExtension;
import com.blog.server.dto.response.PluginMenuResponse;
import com.blog.server.dto.response.PluginStateResponse;
import com.blog.server.dto.response.PluginWidgetResponse;
import com.blog.server.entity.PluginConfig;
import com.blog.server.entity.PluginState;
import com.blog.server.exception.BadRequestException;
import com.blog.server.exception.PluginException;
import com.blog.server.exception.ResourceNotFoundException;
import com.blog.server.plugin.BlogPluginManager;
import com.blog.server.repository.PluginConfigRepository;
import com.blog.server.repository.PluginStateRepository;
import org.pf4j.PluginDescriptor;
import org.pf4j.PluginWrapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PluginManagementService {

    private static final Logger log = LoggerFactory.getLogger(PluginManagementService.class);
    private static final long MAX_PLUGIN_SIZE = 50 * 1024 * 1024; // 50MB

    private final BlogPluginManager pluginManager;
    private final PluginStateRepository stateRepository;
    private final PluginConfigRepository configRepository;
    private final AuditLogService auditLogService;

    public PluginManagementService(BlogPluginManager pluginManager,
                                    PluginStateRepository stateRepository,
                                    PluginConfigRepository configRepository,
                                    AuditLogService auditLogService) {
        this.pluginManager = pluginManager;
        this.stateRepository = stateRepository;
        this.configRepository = configRepository;
        this.auditLogService = auditLogService;
    }

    public List<PluginStateResponse> getAllPlugins() {
        return stateRepository.findAll().stream()
                .map(PluginStateResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public PluginStateResponse getPlugin(String pluginId) {
        PluginState state = stateRepository.findByPluginId(pluginId)
                .orElseThrow(() -> new ResourceNotFoundException("Plugin", pluginId));
        return PluginStateResponse.fromEntity(state);
    }

    @Transactional
    public PluginStateResponse install(MultipartFile file, Long actorUserId) {
        // Validate
        String filename = file.getOriginalFilename();
        if (filename == null || !filename.endsWith(".jar")) {
            throw new BadRequestException("Only .jar files are allowed");
        }
        if (file.getSize() > MAX_PLUGIN_SIZE) {
            throw new BadRequestException("Plugin file too large (max 50MB)");
        }

        try {
            // Ensure plugin directory exists
            Path pluginsDir = pluginManager.getPluginsRoot();
            Files.createDirectories(pluginsDir);

            // Save jar file
            Path jarPath = pluginsDir.resolve(filename);
            Files.copy(file.getInputStream(), jarPath, StandardCopyOption.REPLACE_EXISTING);

            // Load the plugin to get its descriptor
            String pluginId = pluginManager.loadPlugin(jarPath);
            if (pluginId == null) {
                throw new PluginException("Failed to load plugin from jar: " + filename);
            }

            PluginWrapper wrapper = pluginManager.getPlugin(pluginId);
            if (wrapper == null) {
                throw new PluginException("Failed to get plugin wrapper for: " + pluginId);
            }

            PluginDescriptor descriptor = wrapper.getDescriptor();

            // Check for existing
            if (stateRepository.existsByPluginId(pluginId)) {
                // Unload and re-install
                pluginManager.unloadPlugin(pluginId);
                throw new BadRequestException("Plugin already installed: " + pluginId);
            }

            // Persist state
            PluginState state = new PluginState();
            state.setPluginId(pluginId);
            state.setPluginName(descriptor.getPluginDescription() != null
                    ? descriptor.getPluginDescription() : pluginId);
            state.setVersion(descriptor.getVersion() != null
                    ? descriptor.getVersion() : "0.0.0");
            state.setInstalledPath(jarPath.toString());
            state.setStatus(PluginState.PluginStatus.INSTALLED);
            state.setEnabled(false);
            stateRepository.save(state);

            // Initialize default config
            initializeDefaultConfig(pluginId);

            auditLogService.log(actorUserId, "PLUGIN_INSTALL",
                    "PluginState", state.getId(), "{\"pluginId\":\"" + pluginId + "\"}");

            return PluginStateResponse.fromEntity(state);

        } catch (IOException e) {
            throw new PluginException("Failed to install plugin: " + e.getMessage(), e);
        }
    }

    @Transactional
    public PluginStateResponse enable(String pluginId, Long actorUserId) {
        PluginState state = stateRepository.findByPluginId(pluginId)
                .orElseThrow(() -> new ResourceNotFoundException("Plugin", pluginId));

        if (state.isEnabled()) {
            throw new BadRequestException("Plugin is already enabled: " + pluginId);
        }

        try {
            pluginManager.startPlugin(pluginId);
            state.setEnabled(true);
            state.setStatus(PluginState.PluginStatus.ENABLED);
            state.setLastStartedAt(LocalDateTime.now());
            state.setErrorMessage(null);
        } catch (Exception e) {
            state.setStatus(PluginState.PluginStatus.FAILED);
            state.setErrorMessage(e.getMessage());
            stateRepository.save(state);
            throw new PluginException("Failed to start plugin: " + e.getMessage(), e);
        }

        state = stateRepository.save(state);
        auditLogService.log(actorUserId, "PLUGIN_ENABLE",
                "PluginState", state.getId(), "{\"pluginId\":\"" + pluginId + "\"}");

        return PluginStateResponse.fromEntity(state);
    }

    @Transactional
    public PluginStateResponse disable(String pluginId, Long actorUserId) {
        PluginState state = stateRepository.findByPluginId(pluginId)
                .orElseThrow(() -> new ResourceNotFoundException("Plugin", pluginId));

        if (!state.isEnabled()) {
            throw new BadRequestException("Plugin is not enabled: " + pluginId);
        }

        try {
            pluginManager.stopPlugin(pluginId);
            state.setEnabled(false);
            state.setStatus(PluginState.PluginStatus.DISABLED);
            state.setLastStoppedAt(LocalDateTime.now());
        } catch (Exception e) {
            throw new PluginException("Failed to stop plugin: " + e.getMessage(), e);
        }

        state = stateRepository.save(state);
        auditLogService.log(actorUserId, "PLUGIN_DISABLE",
                "PluginState", state.getId(), "{\"pluginId\":\"" + pluginId + "\"}");

        return PluginStateResponse.fromEntity(state);
    }

    @Transactional
    public void uninstall(String pluginId, Long actorUserId) {
        PluginState state = stateRepository.findByPluginId(pluginId)
                .orElseThrow(() -> new ResourceNotFoundException("Plugin", pluginId));

        try {
            if (state.isEnabled()) {
                pluginManager.stopPlugin(pluginId);
            }
            pluginManager.unloadPlugin(pluginId);
        } catch (Exception e) {
            throw new PluginException("Failed to unload plugin: " + e.getMessage(), e);
        }

        // Delete jar file
        try {
            if (state.getInstalledPath() != null) {
                Files.deleteIfExists(Path.of(state.getInstalledPath()));
            }
        } catch (IOException e) {
            log.warn("Failed to delete plugin jar: {}", state.getInstalledPath(), e);
        }

        configRepository.deleteByPluginId(pluginId);
        stateRepository.delete(state);

        auditLogService.log(actorUserId, "PLUGIN_UNINSTALL",
                "PluginState", null, "{\"pluginId\":\"" + pluginId + "\"}");
    }

    public List<PluginMenuResponse> getEnabledPluginMenus() {
        List<PluginMenuResponse> menus = new ArrayList<>();
        for (String pluginId : pluginManager.getEnabledPluginIds()) {
            List<AdminMenuExtension.AdminMenuItem> items = pluginManager.getAdminMenuItems(pluginId);
            if (!items.isEmpty()) {
                List<PluginMenuResponse.MenuItem> menuItems = items.stream()
                        .map(i -> new PluginMenuResponse.MenuItem(
                                i.key(), i.title(), i.icon(), i.routePath(), i.parentKey()))
                        .collect(Collectors.toList());
                menus.add(new PluginMenuResponse(pluginId, pluginId, menuItems));
            }
        }
        return menus;
    }

    public List<PluginWidgetResponse> getEnabledPluginWidgets() {
        List<PluginWidgetResponse> widgets = new ArrayList<>();
        for (String pluginId : pluginManager.getEnabledPluginIds()) {
            List<PublicWidgetExtension.PublicWidget> w = pluginManager.getPublicWidgets(pluginId);
            if (!w.isEmpty()) {
                List<PluginWidgetResponse.WidgetItem> widgetItems = w.stream()
                        .map(wi -> new PluginWidgetResponse.WidgetItem(
                                wi.key(), wi.title(), wi.placement().name(),
                                wi.renderMode().name(), wi.propsSchema()))
                        .collect(Collectors.toList());
                widgets.add(new PluginWidgetResponse(pluginId, pluginId, widgetItems));
            }
        }
        return widgets;
    }

    public String getPluginConfig(String pluginId) {
        return configRepository.findByPluginId(pluginId)
                .map(PluginConfig::getConfigJson)
                .orElse("{}");
    }

    @Transactional
    public void savePluginConfig(String pluginId, String configJson, Long actorUserId) {
        PluginConfig config = configRepository.findByPluginId(pluginId)
                .orElseGet(() -> {
                    PluginConfig c = new PluginConfig();
                    c.setPluginId(pluginId);
                    return c;
                });
        config.setConfigJson(configJson);
        configRepository.save(config);

        auditLogService.log(actorUserId, "PLUGIN_CONFIG_UPDATE",
                "PluginConfig", config.getId(), null);
    }

    public String getPluginSettingsSchema(String pluginId) {
        List<String> schemas = pluginManager.getPluginSettingSchema(pluginId);
        return schemas.isEmpty() ? null : schemas.get(0);
    }

    private void initializeDefaultConfig(String pluginId) {
        String defaultConfig = pluginManager.getPluginDefaultConfig(pluginId);
        PluginConfig config = new PluginConfig();
        config.setPluginId(pluginId);
        config.setConfigJson(defaultConfig);
        configRepository.save(config);
    }
}
