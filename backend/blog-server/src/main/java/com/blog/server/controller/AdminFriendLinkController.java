package com.blog.server.controller;

import com.blog.server.dto.request.FriendLinkRequest;
import com.blog.server.dto.response.ApiResponse;
import com.blog.server.dto.response.FriendLinkResponse;
import com.blog.server.service.FriendLinkService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/friends")
public class AdminFriendLinkController {

    private final FriendLinkService friendLinkService;

    public AdminFriendLinkController(FriendLinkService friendLinkService) {
        this.friendLinkService = friendLinkService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<FriendLinkResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(friendLinkService.getAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<FriendLinkResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(friendLinkService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<FriendLinkResponse>> create(@Valid @RequestBody FriendLinkRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(friendLinkService.create(request)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<FriendLinkResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody FriendLinkRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(friendLinkService.update(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        friendLinkService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }
}
