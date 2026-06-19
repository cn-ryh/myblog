package com.blog.server.plugin;

import com.blog.plugin.api.PluginActionRequest;
import com.blog.plugin.api.PluginActionResponse;
import com.blog.server.repository.PluginConfigRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;

@Component
public class PluginActionDispatcher {

    private final BlogPluginManager pluginManager;
    private final PluginConfigRepository configRepository;
    private final ObjectMapper objectMapper;

    public PluginActionDispatcher(BlogPluginManager pluginManager,
                                   PluginConfigRepository configRepository,
                                   ObjectMapper objectMapper) {
        this.pluginManager = pluginManager;
        this.configRepository = configRepository;
        this.objectMapper = objectMapper;
    }

    public PluginActionResponse dispatch(String pluginId, String actionKey, PluginActionRequest request) {
        HostContextImpl context = new HostContextImpl(pluginId, configRepository, objectMapper);
        return pluginManager.executeAction(pluginId, actionKey, request, context);
    }

    public boolean isPublicAction(String pluginId, String actionKey) {
        return pluginManager.isActionPublic(pluginId, actionKey);
    }
}
