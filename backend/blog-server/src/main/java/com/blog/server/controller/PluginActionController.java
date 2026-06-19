package com.blog.server.controller;

import com.blog.plugin.api.PluginActionRequest;
import com.blog.plugin.api.PluginActionResponse;
import com.blog.server.dto.response.ApiResponse;
import com.blog.server.plugin.PluginActionDispatcher;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/plugins")
public class PluginActionController {

    private final PluginActionDispatcher dispatcher;

    public PluginActionController(PluginActionDispatcher dispatcher) {
        this.dispatcher = dispatcher;
    }

    @PostMapping("/{pluginId}/actions/{actionKey}")
    public ResponseEntity<ApiResponse<PluginActionResponse>> executeAction(
            @PathVariable String pluginId,
            @PathVariable String actionKey,
            @RequestBody Map<String, Object> payload) {

        PluginActionRequest request = new PluginActionRequest(payload);
        PluginActionResponse response = dispatcher.dispatch(pluginId, actionKey, request);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }
}
