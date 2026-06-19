package com.blog.plugin.api;

import org.pf4j.ExtensionPoint;

/**
 * Extension point for plugins to expose their configuration schema.
 * The host application uses this to render admin settings forms.
 */
public interface PluginSettingSchemaExtension extends ExtensionPoint {

    /**
     * Returns a JSON-schema-like definition of this plugin's settings.
     * Returns null or empty string if no settings are needed.
     */
    default String getSettingsSchema() {
        return null;
    }

    /**
     * Returns the default configuration values as JSON.
     */
    default String getDefaultConfig() {
        return "{}";
    }
}
