package com.blog.server.controller;

import com.blog.server.dto.response.*;
import com.blog.server.entity.PostLike;
import com.blog.server.entity.PostFavorite;
import com.blog.server.entity.User;
import com.blog.server.repository.PostLikeRepository;
import com.blog.server.repository.PostFavoriteRepository;
import com.blog.server.repository.PostRepository;
import com.blog.server.service.CommentService;
import com.blog.server.service.UserService;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;
    private final PostLikeRepository postLikeRepository;
    private final PostFavoriteRepository postFavoriteRepository;
    private final PostRepository postRepository;
    private final CommentService commentService;

    public UserController(UserService userService,
                          PostLikeRepository postLikeRepository,
                          PostFavoriteRepository postFavoriteRepository,
                          PostRepository postRepository,
                          CommentService commentService) {
        this.userService = userService;
        this.postLikeRepository = postLikeRepository;
        this.postFavoriteRepository = postFavoriteRepository;
        this.postRepository = postRepository;
        this.commentService = commentService;
    }

    @GetMapping("/{id}/profile")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getUserProfile(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(userService.getUserProfile(id)));
    }

    @GetMapping("/by-username/{username}")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getUserByUsername(@PathVariable String username) {
        return ResponseEntity.ok(ApiResponse.ok(userService.getUserByUsername(username)));
    }

    @GetMapping("/me/likes")
    public ResponseEntity<ApiResponse<PostListResponse>> getMyLikes(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        List<PostLike> likes = postLikeRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        List<Long> postIds = likes.stream().map(PostLike::getPostId).collect(Collectors.toList());

        List<PostSummary> allItems = postIds.isEmpty() ? List.of() :
                postRepository.findByIdInOrderByPublishedAtDesc(postIds).stream()
                        .map(PostSummary::fromEntity)
                        .collect(Collectors.toList());

        int start = page * size;
        int end = Math.min(start + size, allItems.size());
        List<PostSummary> items = start < allItems.size() ? allItems.subList(start, end) : List.of();

        PostListResponse response = new PostListResponse();
        response.setItems(items);
        response.setPage(page);
        response.setSize(size);
        response.setTotal(allItems.size());
        response.setTotalPages(allItems.isEmpty() ? 0 : (int) Math.ceil((double) allItems.size() / size));
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/me/favorites")
    public ResponseEntity<ApiResponse<PostListResponse>> getMyFavorites(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        List<PostFavorite> favorites = postFavoriteRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        List<Long> postIds = favorites.stream().map(PostFavorite::getPostId).collect(Collectors.toList());

        List<PostSummary> allItems = postIds.isEmpty() ? List.of() :
                postRepository.findByIdInOrderByPublishedAtDesc(postIds).stream()
                        .map(PostSummary::fromEntity)
                        .collect(Collectors.toList());

        int start = page * size;
        int end = Math.min(start + size, allItems.size());
        List<PostSummary> items = start < allItems.size() ? allItems.subList(start, end) : List.of();

        PostListResponse response = new PostListResponse();
        response.setItems(items);
        response.setPage(page);
        response.setSize(size);
        response.setTotal(allItems.size());
        response.setTotalPages(allItems.isEmpty() ? 0 : (int) Math.ceil((double) allItems.size() / size));
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping("/me/comments")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMyComments(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<CommentResponse> comments = commentService.getCommentsByUserId(user.getId(), page, size);
        Map<String, Object> data = Map.of(
                "items", comments.getContent(),
                "page", comments.getNumber(),
                "size", comments.getSize(),
                "total", comments.getTotalElements(),
                "totalPages", comments.getTotalPages()
        );
        return ResponseEntity.ok(ApiResponse.ok(data));
    }
}
