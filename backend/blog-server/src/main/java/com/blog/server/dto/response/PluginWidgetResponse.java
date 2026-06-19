package com.blog.server.dto.response;

import java.util.List;

public class PluginWidgetResponse {

    private String pluginId;
    private String pluginName;
    private List<WidgetItem> widgets;

    public PluginWidgetResponse(String pluginId, String pluginName, List<WidgetItem> widgets) {
        this.pluginId = pluginId;
        this.pluginName = pluginName;
        this.widgets = widgets;
    }

    public String getPluginId() { return pluginId; }
    public String getPluginName() { return pluginName; }
    public List<WidgetItem> getWidgets() { return widgets; }

    public static class WidgetItem {
        private String key;
        private String title;
        private String placement;
        private String renderMode;
        private String propsSchema;

        public WidgetItem(String key, String title, String placement, String renderMode, String propsSchema) {
            this.key = key;
            this.title = title;
            this.placement = placement;
            this.renderMode = renderMode;
            this.propsSchema = propsSchema;
        }

        public String getKey() { return key; }
        public String getTitle() { return title; }
        public String getPlacement() { return placement; }
        public String getRenderMode() { return renderMode; }
        public String getPropsSchema() { return propsSchema; }
    }
}
