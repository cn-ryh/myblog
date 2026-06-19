package com.blog.server.dto.response;

import java.util.List;

public class PluginMenuResponse {

    private String pluginId;
    private String pluginName;
    private List<MenuItem> menuItems;

    public PluginMenuResponse(String pluginId, String pluginName, List<MenuItem> menuItems) {
        this.pluginId = pluginId;
        this.pluginName = pluginName;
        this.menuItems = menuItems;
    }

    public String getPluginId() { return pluginId; }
    public String getPluginName() { return pluginName; }
    public List<MenuItem> getMenuItems() { return menuItems; }

    public static class MenuItem {
        private String key;
        private String title;
        private String icon;
        private String routePath;
        private String parentKey;

        public MenuItem(String key, String title, String icon, String routePath, String parentKey) {
            this.key = key;
            this.title = title;
            this.icon = icon;
            this.routePath = routePath;
            this.parentKey = parentKey;
        }

        public String getKey() { return key; }
        public String getTitle() { return title; }
        public String getIcon() { return icon; }
        public String getRoutePath() { return routePath; }
        public String getParentKey() { return parentKey; }
    }
}
