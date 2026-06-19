package com.blog.plugin.api;

import org.pf4j.ExtensionPoint;

/**
 * Base marker extension for all blog plugins.
 * Every plugin should implement this interface to be recognized by the platform.
 */
public interface BlogPluginExtension extends ExtensionPoint {

    /**
     * Unique identifier for this plugin.
     */
    String pluginId();

    /**
     * Human-readable display name.
     */
    String displayName();

    /**
     * Short description of what this plugin does.
     */
    String description();
}
