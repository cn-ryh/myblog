package com.blog.server.plugin;

import com.blog.plugin.api.BlogContext;
import com.blog.server.entity.PluginConfig;
import com.blog.server.entity.User;
import com.blog.server.repository.PluginConfigRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Collections;
import java.util.Map;

public class HostContextImpl implements BlogContext {

    private final String pluginId;
    private final PluginConfigRepository configRepository;
    private final ObjectMapper objectMapper;

    public HostContextImpl(String pluginId, PluginConfigRepository configRepository, ObjectMapper objectMapper) {
        this.pluginId = pluginId;
        this.configRepository = configRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    public Map<String, Object> getPluginConfig() {
        return configRepository.findByPluginId(pluginId)
                .map(PluginConfig::getConfigJson)
                .map(json -> {
                    try {
                        return objectMapper.readValue(json, new TypeReference<Map<String, Object>>() {});
                    } catch (Exception e) {
                        return Collections.<String, Object>emptyMap();
                    }
                })
                .orElse(Collections.emptyMap());
    }

    @Override
    @SuppressWarnings("unchecked")
    public <T> T getConfigValue(String key, Class<T> type) {
        Map<String, Object> config = getPluginConfig();
        Object value = config.get(key);
        if (value == null) return null;
        if (type.isInstance(value)) return (T) value;
        return objectMapper.convertValue(value, type);
    }

    @Override
    public boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.isAuthenticated()
                && auth.getPrincipal() instanceof User
                && "ADMIN".equals(((User) auth.getPrincipal()).getRole());
    }

    @Override
    public String currentUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && auth.getPrincipal() instanceof User) {
            return ((User) auth.getPrincipal()).getUsername();
        }
        return null;
    }
}
