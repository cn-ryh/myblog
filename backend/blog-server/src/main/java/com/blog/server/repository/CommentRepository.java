package com.blog.server.repository;

import com.blog.server.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByPostIdAndParentIdIsNullOrderByCreatedAtDesc(Long postId);
    long countByPostId(Long postId);
    Page<Comment> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
}
