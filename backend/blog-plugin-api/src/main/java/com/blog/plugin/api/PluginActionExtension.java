package com.blog.plugin.api;

import org.pf4j.ExtensionPoint;

/**
 * Extension point for plugins to expose backend action handlers.
 * Actions are dispatched through: POST /api/plugins/{pluginId}/actions/{actionKey}
 */
public interface PluginActionExtension extends ExtensionPoint {

    /**
     * Returns the action key this handler responds to.
     */
    String actionKey();

    /**
     * Whether this action is publicly accessible without authentication.
     * Default is false (admin-only).
     */
    default boolean isPublic() {
        return false;
    }

    /**
     * Execute the action.
     */
    PluginActionResponse execute(PluginActionRequest request, BlogContext context);
}
