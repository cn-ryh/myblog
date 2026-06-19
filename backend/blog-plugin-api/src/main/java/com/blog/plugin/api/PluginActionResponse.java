package com.blog.plugin.api;

import java.util.Collections;
import java.util.Map;

/**
 * Response DTO for plugin action execution.
 */
public class PluginActionResponse {

    private boolean success;
    private String message;
    private Map<String, Object> data;

    public PluginActionResponse() {
        this.success = true;
        this.data = Collections.emptyMap();
    }

    public static PluginActionResponse ok(String message) {
        PluginActionResponse r = new PluginActionResponse();
        r.success = true;
        r.message = message;
        return r;
    }

    public static PluginActionResponse ok(String message, Map<String, Object> data) {
        PluginActionResponse r = new PluginActionResponse();
        r.success = true;
        r.message = message;
        r.data = data;
        return r;
    }

    public static PluginActionResponse error(String message) {
        PluginActionResponse r = new PluginActionResponse();
        r.success = false;
        r.message = message;
        return r;
    }

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public Map<String, Object> getData() { return data; }
    public void setData(Map<String, Object> data) { this.data = data; }
}
