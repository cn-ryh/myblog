package com.blog.plugin.api;

import org.pf4j.ExtensionPoint;

import java.util.Collections;
import java.util.List;

/**
 * Extension point for plugins to contribute public-facing widgets.
 */
public interface PublicWidgetExtension extends ExtensionPoint {

    /**
     * Returns the list of public widgets this plugin contributes.
     */
    default List<PublicWidget> getWidgets() {
        return Collections.emptyList();
    }

    record PublicWidget(
            String key,
            String title,
            Placement placement,
            RenderMode renderMode,
            String propsSchema
    ) {}

    enum Placement {
        SIDEBAR,
        FOOTER,
        HEADER,
        CONTENT_TOP,
        CONTENT_BOTTOM
    }

    enum RenderMode {
        METADATA_ONLY,
        IFRAME,
        REMOTE_COMPONENT_PLACEHOLDER
    }
}
