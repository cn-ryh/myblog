package com.blog.plugin.api;

import java.util.Collections;
import java.util.Map;

/**
 * Request DTO for plugin action execution.
 */
public class PluginActionRequest {

    private Map<String, Object> payload;

    public PluginActionRequest() {
        this.payload = Collections.emptyMap();
    }

    public PluginActionRequest(Map<String, Object> payload) {
        this.payload = payload != null ? payload : Collections.emptyMap();
    }

    public Map<String, Object> getPayload() {
        return payload;
    }

    public void setPayload(Map<String, Object> payload) {
        this.payload = payload;
    }

    @SuppressWarnings("unchecked")
    public <T> T get(String key, Class<T> type) {
        Object value = payload.get(key);
        if (value == null) return null;
        if (type.isInstance(value)) return (T) value;
        return null;
    }

    public String getString(String key) {
        Object value = payload.get(key);
        return value != null ? value.toString() : null;
    }
}
