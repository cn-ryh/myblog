package com.blog.server.controller;

import com.blog.server.dto.request.CommentRequest;
import com.blog.server.dto.request.VisitorActionRequest;
import com.blog.server.dto.response.*;
import com.blog.server.entity.User;
import com.blog.server.service.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@Validated
public class PublicController {

    private final PostService postService;
    private final CategoryService categoryService;
    private final TagService tagService;
    private final SiteSettingService siteSettingService;
    private final PluginManagementService pluginManagementService;
    private final CommentService commentService;
    private final PostInteractionService postInteractionService;
    private final FriendLinkService friendLinkService;

    public PublicController(PostService postService, CategoryService categoryService,
                            TagService tagService, SiteSettingService siteSettingService,
                            PluginManagementService pluginManagementService,
                            CommentService commentService,
                            PostInteractionService postInteractionService,
                            FriendLinkService friendLinkService) {
        this.postService = postService;
        this.categoryService = categoryService;
        this.tagService = tagService;
        this.siteSettingService = siteSettingService;
        this.pluginManagementService = pluginManagementService;
        this.commentService = commentService;
        this.postInteractionService = postInteractionService;
        this.friendLinkService = friendLinkService;
    }

    // Posts
    @GetMapping("/posts")
    public ResponseEntity<ApiResponse<PostListResponse>> getPosts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") @Max(value = 100, message = "Size must not exceed 100") int size) {
        return ResponseEntity.ok(ApiResponse.ok(postService.getPublishedPosts(page, size)));
    }

    @GetMapping("/posts/{slug}")
    public ResponseEntity<ApiResponse<PostResponse>> getPost(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.ok(postService.getPostBySlug(slug)));
    }

    @GetMapping("/posts/category/{slug}")
    public ResponseEntity<ApiResponse<PostListResponse>> getPostsByCategory(
            @PathVariable String slug,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") @Max(value = 100, message = "Size must not exceed 100") int size) {
        return ResponseEntity.ok(ApiResponse.ok(postService.getPostsByCategory(slug, page, size)));
    }

    @GetMapping("/posts/tag/{slug}")
    public ResponseEntity<ApiResponse<PostListResponse>> getPostsByTag(
            @PathVariable String slug,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") @Max(value = 100, message = "Size must not exceed 100") int size) {
        return ResponseEntity.ok(ApiResponse.ok(postService.getPostsByTag(slug, page, size)));
    }

    // Categories
    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getCategories() {
        return ResponseEntity.ok(ApiResponse.ok(categoryService.getAll()));
    }

    @GetMapping("/categories/{slug}")
    public ResponseEntity<ApiResponse<CategoryResponse>> getCategory(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.ok(categoryService.getBySlug(slug)));
    }

    // Tags
    @GetMapping("/tags")
    public ResponseEntity<ApiResponse<List<TagResponse>>> getTags() {
        return ResponseEntity.ok(ApiResponse.ok(tagService.getAll()));
    }

    // Archives
    @GetMapping("/archives")
    public ResponseEntity<ApiResponse<ArchiveResponse>> getArchives() {
        return ResponseEntity.ok(ApiResponse.ok(postService.getArchives()));
    }

    // Site settings (public)
    @GetMapping("/settings/public")
    public ResponseEntity<ApiResponse<Map<String, String>>> getPublicSettings() {
        return ResponseEntity.ok(ApiResponse.ok(siteSettingService.getPublicSettings()));
    }

    // Plugin widgets (public)
    @GetMapping("/plugins/widgets")
    public ResponseEntity<ApiResponse<List<PluginWidgetResponse>>> getPluginWidgets() {
        return ResponseEntity.ok(ApiResponse.ok(pluginManagementService.getEnabledPluginWidgets()));
    }

    // Search
    @GetMapping("/posts/search")
    public ResponseEntity<ApiResponse<PostListResponse>> searchPosts(
            @RequestParam String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") @Max(value = 100, message = "Size must not exceed 100") int size) {
        return ResponseEntity.ok(ApiResponse.ok(postService.searchPosts(q, page, size)));
    }

    // Comments
    @GetMapping("/comments")
    public ResponseEntity<ApiResponse<List<CommentResponse>>> getComments(@RequestParam Long postId) {
        return ResponseEntity.ok(ApiResponse.ok(commentService.getCommentsByPostId(postId)));
    }

    @PostMapping("/comments")
    public ResponseEntity<ApiResponse<CommentResponse>> createComment(
            @Valid @RequestBody CommentRequest request,
            @AuthenticationPrincipal User user) {
        Long userId = user != null ? user.getId() : null;
        return ResponseEntity.ok(ApiResponse.ok(commentService.createComment(request, userId)));
    }

    // Post Interactions — auth-aware
    @GetMapping("/posts/{id}/interactions")
    public ResponseEntity<ApiResponse<PostInteractionResponse>> getInteractions(
            @PathVariable Long id,
            @RequestParam(required = false) String visitorId,
            @AuthenticationPrincipal User user) {
        Long userId = user != null ? user.getId() : null;
        return ResponseEntity.ok(ApiResponse.ok(
                postInteractionService.getInteractions(id, visitorId, userId)));
    }

    @PostMapping("/posts/{id}/like")
    public ResponseEntity<ApiResponse<PostInteractionResponse>> likePost(
            @PathVariable Long id,
            @Valid @RequestBody VisitorActionRequest request,
            @AuthenticationPrincipal User user) {
        if (user != null) {
            return ResponseEntity.ok(ApiResponse.ok(
                    postInteractionService.likePostByUser(id, user.getId())));
        }
        return ResponseEntity.ok(ApiResponse.ok(
                postInteractionService.likePost(id, request.getVisitorId())));
    }

    @DeleteMapping("/posts/{id}/like")
    public ResponseEntity<ApiResponse<PostInteractionResponse>> unlikePost(
            @PathVariable Long id,
            @RequestParam(required = false) String visitorId,
            @AuthenticationPrincipal User user) {
        if (user != null) {
            return ResponseEntity.ok(ApiResponse.ok(
                    postInteractionService.unlikePostByUser(id, user.getId())));
        }
        return ResponseEntity.ok(ApiResponse.ok(
                postInteractionService.unlikePost(id, visitorId)));
    }

    @PostMapping("/posts/{id}/favorite")
    public ResponseEntity<ApiResponse<PostInteractionResponse>> favoritePost(
            @PathVariable Long id,
            @Valid @RequestBody VisitorActionRequest request,
            @AuthenticationPrincipal User user) {
        if (user != null) {
            return ResponseEntity.ok(ApiResponse.ok(
                    postInteractionService.favoritePostByUser(id, user.getId())));
        }
        return ResponseEntity.ok(ApiResponse.ok(
                postInteractionService.favoritePost(id, request.getVisitorId())));
    }

    @DeleteMapping("/posts/{id}/favorite")
    public ResponseEntity<ApiResponse<PostInteractionResponse>> unfavoritePost(
            @PathVariable Long id,
            @RequestParam(required = false) String visitorId,
            @AuthenticationPrincipal User user) {
        if (user != null) {
            return ResponseEntity.ok(ApiResponse.ok(
                    postInteractionService.unfavoritePostByUser(id, user.getId())));
        }
        return ResponseEntity.ok(ApiResponse.ok(
                postInteractionService.unfavoritePost(id, visitorId)));
    }

    // Friend Links
    @GetMapping("/friends")
    public ResponseEntity<ApiResponse<List<FriendLinkResponse>>> getFriendLinks() {
        return ResponseEntity.ok(ApiResponse.ok(friendLinkService.getAll()));
    }

    // Site Statistics
    @GetMapping("/statistics")
    public ResponseEntity<ApiResponse<SiteStatisticsResponse>> getStatistics() {
        long totalPosts = postService.getPublishedPosts(0, 1).getTotal();
        long totalCategories = categoryService.getAll().size();
        long totalTags = tagService.getAll().size();
        long totalComments = commentService.getTotalComments();
        return ResponseEntity.ok(ApiResponse.ok(
                new SiteStatisticsResponse(totalPosts, totalCategories, totalTags, totalComments)));
    }
}
