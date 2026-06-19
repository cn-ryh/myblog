package com.blog.server.repository;

import com.blog.server.entity.PostFavorite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PostFavoriteRepository extends JpaRepository<PostFavorite, Long> {
    long countByPostId(Long postId);
    Optional<PostFavorite> findByPostIdAndVisitorId(Long postId, String visitorId);
    boolean existsByPostIdAndVisitorId(Long postId, String visitorId);
    Optional<PostFavorite> findByPostIdAndUserId(Long postId, Long userId);
    boolean existsByPostIdAndUserId(Long postId, Long userId);
    List<PostFavorite> findByUserIdOrderByCreatedAtDesc(Long userId);
}
