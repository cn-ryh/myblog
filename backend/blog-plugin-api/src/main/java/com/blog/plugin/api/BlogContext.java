package com.blog.plugin.api;

import java.util.Map;

/**
 * Controlled context that plugins can access during execution.
 * Provides limited, read-only access to host resources.
 */
public interface BlogContext {

    /**
     * Returns the plugin's persisted configuration as a map.
     */
    Map<String, Object> getPluginConfig();

    /**
     * Returns a specific config value by key.
     */
    <T> T getConfigValue(String key, Class<T> type);

    /**
     * Whether the current request is authenticated as admin.
     */
    boolean isAdmin();

    /**
     * Returns the current admin username, or null if not authenticated.
     */
    String currentUsername();
}
