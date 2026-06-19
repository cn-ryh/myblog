package com.blog.server.controller;

import com.blog.server.dto.request.PluginConfigRequest;
import com.blog.server.dto.response.ApiResponse;
import com.blog.server.dto.response.PluginMenuResponse;
import com.blog.server.dto.response.PluginStateResponse;
import com.blog.server.entity.User;
import com.blog.server.service.PluginManagementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/admin/plugins")
public class AdminPluginController {

    private final PluginManagementService pluginManagementService;

    public AdminPluginController(PluginManagementService pluginManagementService) {
        this.pluginManagementService = pluginManagementService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<PluginStateResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(pluginManagementService.getAllPlugins()));
    }

    @GetMapping("/{pluginId}")
    public ResponseEntity<ApiResponse<PluginStateResponse>> getOne(@PathVariable String pluginId) {
        return ResponseEntity.ok(ApiResponse.ok(pluginManagementService.getPlugin(pluginId)));
    }

    @PostMapping("/install")
    public ResponseEntity<ApiResponse<PluginStateResponse>> install(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal User user) {
        PluginStateResponse response = pluginManagementService.install(file, user.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(response));
    }

    @PostMapping("/{pluginId}/enable")
    public ResponseEntity<ApiResponse<PluginStateResponse>> enable(
            @PathVariable String pluginId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.ok(pluginManagementService.enable(pluginId, user.getId())));
    }

    @PostMapping("/{pluginId}/disable")
    public ResponseEntity<ApiResponse<PluginStateResponse>> disable(
            @PathVariable String pluginId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.ok(pluginManagementService.disable(pluginId, user.getId())));
    }

    @DeleteMapping("/{pluginId}")
    public ResponseEntity<ApiResponse<Void>> uninstall(
            @PathVariable String pluginId,
            @AuthenticationPrincipal User user) {
        pluginManagementService.uninstall(pluginId, user.getId());
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    @GetMapping("/{pluginId}/config")
    public ResponseEntity<ApiResponse<String>> getConfig(@PathVariable String pluginId) {
        return ResponseEntity.ok(ApiResponse.ok(pluginManagementService.getPluginConfig(pluginId)));
    }

    @PutMapping("/{pluginId}/config")
    public ResponseEntity<ApiResponse<Void>> updateConfig(
            @PathVariable String pluginId,
            @Valid @RequestBody PluginConfigRequest request,
            @AuthenticationPrincipal User user) {
        pluginManagementService.savePluginConfig(pluginId, request.getConfigJson(), user.getId());
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    @GetMapping("/{pluginId}/schema")
    public ResponseEntity<ApiResponse<String>> getSettingsSchema(@PathVariable String pluginId) {
        String schema = pluginManagementService.getPluginSettingsSchema(pluginId);
        return ResponseEntity.ok(ApiResponse.ok(schema));
    }

    @GetMapping("/menus")
    public ResponseEntity<ApiResponse<List<PluginMenuResponse>>> getMenus() {
        return ResponseEntity.ok(ApiResponse.ok(pluginManagementService.getEnabledPluginMenus()));
    }
}
