package com.blog.server.service;

import com.blog.server.dto.response.PostInteractionResponse;
import com.blog.server.entity.PostFavorite;
import com.blog.server.entity.PostLike;
import com.blog.server.exception.ResourceNotFoundException;
import com.blog.server.repository.PostFavoriteRepository;
import com.blog.server.repository.PostLikeRepository;
import com.blog.server.repository.PostRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PostInteractionService {

    private final PostLikeRepository postLikeRepository;
    private final PostFavoriteRepository postFavoriteRepository;
    private final PostRepository postRepository;

    public PostInteractionService(PostLikeRepository postLikeRepository,
                                   PostFavoriteRepository postFavoriteRepository,
                                   PostRepository postRepository) {
        this.postLikeRepository = postLikeRepository;
        this.postFavoriteRepository = postFavoriteRepository;
        this.postRepository = postRepository;
    }

    public PostInteractionResponse getInteractions(Long postId, String visitorId, Long userId) {
        if (!postRepository.existsById(postId)) {
            throw new ResourceNotFoundException("Post", postId);
        }

        long likeCount = postLikeRepository.countByPostId(postId);
        long favoriteCount = postFavoriteRepository.countByPostId(postId);
        boolean liked = (userId != null && postLikeRepository.existsByPostIdAndUserId(postId, userId))
                || (visitorId != null && postLikeRepository.existsByPostIdAndVisitorId(postId, visitorId));
        boolean favorited = (userId != null && postFavoriteRepository.existsByPostIdAndUserId(postId, userId))
                || (visitorId != null && postFavoriteRepository.existsByPostIdAndVisitorId(postId, visitorId));

        return PostInteractionResponse.of(postId, likeCount, favoriteCount, liked, favorited);
    }

    // Visitor-based (anonymous) interactions — backward compatible
    public PostInteractionResponse getInteractions(Long postId, String visitorId) {
        return getInteractions(postId, visitorId, null);
    }

    @Transactional
    public PostInteractionResponse likePost(Long postId, String visitorId) {
        if (!postRepository.existsById(postId)) {
            throw new ResourceNotFoundException("Post", postId);
        }

        if (!postLikeRepository.existsByPostIdAndVisitorId(postId, visitorId)) {
            PostLike like = new PostLike();
            like.setPostId(postId);
            like.setVisitorId(visitorId);
            postLikeRepository.save(like);
        }

        return getInteractions(postId, visitorId, null);
    }

    @Transactional
    public PostInteractionResponse likePostByUser(Long postId, Long userId) {
        if (!postRepository.existsById(postId)) {
            throw new ResourceNotFoundException("Post", postId);
        }

        if (!postLikeRepository.existsByPostIdAndUserId(postId, userId)) {
            PostLike like = new PostLike();
            like.setPostId(postId);
            like.setUserId(userId);
            postLikeRepository.save(like);
        }

        return getInteractions(postId, null, userId);
    }

    @Transactional
    public PostInteractionResponse unlikePost(Long postId, String visitorId) {
        postLikeRepository.findByPostIdAndVisitorId(postId, visitorId)
                .ifPresent(postLikeRepository::delete);

        return getInteractions(postId, visitorId, null);
    }

    @Transactional
    public PostInteractionResponse unlikePostByUser(Long postId, Long userId) {
        postLikeRepository.findByPostIdAndUserId(postId, userId)
                .ifPresent(postLikeRepository::delete);

        return getInteractions(postId, null, userId);
    }

    @Transactional
    public PostInteractionResponse favoritePost(Long postId, String visitorId) {
        if (!postRepository.existsById(postId)) {
            throw new ResourceNotFoundException("Post", postId);
        }

        if (!postFavoriteRepository.existsByPostIdAndVisitorId(postId, visitorId)) {
            PostFavorite favorite = new PostFavorite();
            favorite.setPostId(postId);
            favorite.setVisitorId(visitorId);
            postFavoriteRepository.save(favorite);
        }

        return getInteractions(postId, visitorId, null);
    }

    @Transactional
    public PostInteractionResponse favoritePostByUser(Long postId, Long userId) {
        if (!postRepository.existsById(postId)) {
            throw new ResourceNotFoundException("Post", postId);
        }

        if (!postFavoriteRepository.existsByPostIdAndUserId(postId, userId)) {
            PostFavorite favorite = new PostFavorite();
            favorite.setPostId(postId);
            favorite.setUserId(userId);
            postFavoriteRepository.save(favorite);
        }

        return getInteractions(postId, null, userId);
    }

    @Transactional
    public PostInteractionResponse unfavoritePost(Long postId, String visitorId) {
        postFavoriteRepository.findByPostIdAndVisitorId(postId, visitorId)
                .ifPresent(postFavoriteRepository::delete);

        return getInteractions(postId, visitorId, null);
    }

    @Transactional
    public PostInteractionResponse unfavoritePostByUser(Long postId, Long userId) {
        postFavoriteRepository.findByPostIdAndUserId(postId, userId)
                .ifPresent(postFavoriteRepository::delete);

        return getInteractions(postId, null, userId);
    }
}
