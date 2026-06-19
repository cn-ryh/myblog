package com.blog.server.controller;

import com.blog.server.dto.request.SiteSettingRequest;
import com.blog.server.dto.response.ApiResponse;
import com.blog.server.dto.response.SiteSettingResponse;
import com.blog.server.service.SiteSettingService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/settings")
public class AdminSettingsController {

    private final SiteSettingService siteSettingService;

    public AdminSettingsController(SiteSettingService siteSettingService) {
        this.siteSettingService = siteSettingService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, String>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(siteSettingService.getAllSettings()));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<SiteSettingResponse>> update(@Valid @RequestBody SiteSettingRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(siteSettingService.update(request)));
    }

    @DeleteMapping("/{key}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> delete(@PathVariable String key) {
        siteSettingService.delete(key);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("deleted", true, "key", key)));
    }
}
