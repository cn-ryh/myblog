package com.blog.server.repository;

import com.blog.server.entity.PostLike;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PostLikeRepository extends JpaRepository<PostLike, Long> {
    long countByPostId(Long postId);
    Optional<PostLike> findByPostIdAndVisitorId(Long postId, String visitorId);
    boolean existsByPostIdAndVisitorId(Long postId, String visitorId);
    Optional<PostLike> findByPostIdAndUserId(Long postId, Long userId);
    boolean existsByPostIdAndUserId(Long postId, Long userId);
    List<PostLike> findByUserIdOrderByCreatedAtDesc(Long userId);
}
