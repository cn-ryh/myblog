package com.blog.server.plugin;

import com.blog.plugin.api.*;
import com.blog.server.exception.PluginException;
import org.pf4j.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

public class BlogPluginManager extends DefaultPluginManager {

    private static final Logger log = LoggerFactory.getLogger(BlogPluginManager.class);

    public BlogPluginManager(Path pluginsRoot) {
        super(pluginsRoot);
    }

    @Override
    protected PluginFactory createPluginFactory() {
        return new DefaultPluginFactory();
    }

    @Override
    protected ExtensionFactory createExtensionFactory() {
        return new DefaultExtensionFactory();
    }

    public List<AdminMenuExtension.AdminMenuItem> getAdminMenuItems(String pluginId) {
        List<AdminMenuExtension> extensions = getExtensions(AdminMenuExtension.class, pluginId);
        List<AdminMenuExtension.AdminMenuItem> items = new ArrayList<>();
        for (AdminMenuExtension ext : extensions) {
            items.addAll(ext.getMenuItems());
        }
        return items;
    }

    public List<PublicWidgetExtension.PublicWidget> getPublicWidgets(String pluginId) {
        List<PublicWidgetExtension> extensions = getExtensions(PublicWidgetExtension.class, pluginId);
        List<PublicWidgetExtension.PublicWidget> widgets = new ArrayList<>();
        for (PublicWidgetExtension ext : extensions) {
            widgets.addAll(ext.getWidgets());
        }
        return widgets;
    }

    public List<String> getPluginSettingSchema(String pluginId) {
        List<PluginSettingSchemaExtension> extensions = getExtensions(PluginSettingSchemaExtension.class, pluginId);
        return extensions.stream()
                .map(PluginSettingSchemaExtension::getSettingsSchema)
                .filter(s -> s != null && !s.isEmpty())
                .collect(Collectors.toList());
    }

    public String getPluginDefaultConfig(String pluginId) {
        List<PluginSettingSchemaExtension> extensions = getExtensions(PluginSettingSchemaExtension.class, pluginId);
        return extensions.stream()
                .map(PluginSettingSchemaExtension::getDefaultConfig)
                .findFirst()
                .orElse("{}");
    }

    public PluginActionResponse executeAction(String pluginId, String actionKey,
                                               PluginActionRequest request, BlogContext context) {
        List<PluginActionExtension> extensions = getExtensions(PluginActionExtension.class, pluginId);
        for (PluginActionExtension ext : extensions) {
            if (ext.actionKey().equals(actionKey)) {
                return ext.execute(request, context);
            }
        }
        throw new PluginException("Action not found: " + actionKey + " in plugin: " + pluginId);
    }

    public boolean isActionPublic(String pluginId, String actionKey) {
        List<PluginActionExtension> extensions = getExtensions(PluginActionExtension.class, pluginId);
        for (PluginActionExtension ext : extensions) {
            if (ext.actionKey().equals(actionKey)) {
                return ext.isPublic();
            }
        }
        return false;
    }

    public List<PostLifecycleExtension> getPostLifecycleExtensions(String pluginId) {
        return getExtensions(PostLifecycleExtension.class, pluginId);
    }

    /**
     * Returns all PostLifecycleExtensions from all enabled (started) plugins.
     */
    public List<PostLifecycleExtension> getAllPostLifecycleExtensions() {
        List<PostLifecycleExtension> all = new ArrayList<>();
        for (PluginWrapper wrapper : getStartedPlugins()) {
            all.addAll(getExtensions(PostLifecycleExtension.class, wrapper.getPluginId()));
        }
        return all;
    }

    public List<String> getEnabledPluginIds() {
        return getStartedPlugins().stream()
                .map(PluginWrapper::getPluginId)
                .collect(Collectors.toList());
    }
}
