package com.blog.plugin.api;

/**
 * Generic result wrapper for plugin operations.
 */
public class PluginResult<T> {

    private boolean success;
    private T data;
    private String error;

    private PluginResult() {}

    public static <T> PluginResult<T> ok(T data) {
        PluginResult<T> r = new PluginResult<>();
        r.success = true;
        r.data = data;
        return r;
    }

    public static <T> PluginResult<T> fail(String error) {
        PluginResult<T> r = new PluginResult<>();
        r.success = false;
        r.error = error;
        return r;
    }

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }

    public T getData() { return data; }
    public void setData(T data) { this.data = data; }

    public String getError() { return error; }
    public void setError(String error) { this.error = error; }
}
