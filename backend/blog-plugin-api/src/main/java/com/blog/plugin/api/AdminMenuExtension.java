package com.blog.plugin.api;

import org.pf4j.ExtensionPoint;

import java.util.Collections;
import java.util.List;

/**
 * Extension point for plugins to contribute admin menu items.
 */
public interface AdminMenuExtension extends ExtensionPoint {

    /**
     * Returns the list of admin menu items this plugin contributes.
     */
    default List<AdminMenuItem> getMenuItems() {
        return Collections.emptyList();
    }

    record AdminMenuItem(
            String key,
            String title,
            String icon,
            String routePath,
            String parentKey
    ) {}
}
