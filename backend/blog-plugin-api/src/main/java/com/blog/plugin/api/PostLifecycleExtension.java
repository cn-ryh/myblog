package com.blog.plugin.api;

import org.pf4j.ExtensionPoint;

/**
 * Extension point for plugins to hook into post lifecycle events.
 * All hooks receive a safe PostSnapshot DTO, not the JPA entity.
 */
public interface PostLifecycleExtension extends ExtensionPoint {

    default void beforePublish(PostSnapshot post) {}

    default void afterPublish(PostSnapshot post) {}

    default void afterUpdate(PostSnapshot post) {}

    default void afterDelete(PostSnapshot post) {}
}
