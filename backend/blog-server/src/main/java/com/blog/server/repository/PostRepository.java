package com.blog.server.repository;

import com.blog.server.entity.Post;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PostRepository extends JpaRepository<Post, Long> {

    Optional<Post> findBySlug(String slug);

    Page<Post> findByStatus(Post.PostStatus status, Pageable pageable);

    @Query("SELECT p FROM Post p WHERE p.status = 'PUBLISHED' AND p.category.id = :categoryId")
    Page<Post> findPublishedByCategoryId(@Param("categoryId") Long categoryId, Pageable pageable);

    @Query("SELECT p FROM Post p JOIN p.tags t WHERE p.status = 'PUBLISHED' AND t.id = :tagId")
    Page<Post> findPublishedByTagId(@Param("tagId") Long tagId, Pageable pageable);

    @Query("SELECT p FROM Post p WHERE p.status = 'PUBLISHED' ORDER BY p.publishedAt DESC")
    List<Post> findPublishedOrderByPublishedAtDesc();

    @Query("SELECT p FROM Post p WHERE p.status = 'PUBLISHED' AND p.publishedAt <= CURRENT_TIMESTAMP ORDER BY p.publishedAt DESC")
    Page<Post> findPublishedPosts(Pageable pageable);

    @Query("SELECT EXTRACT(YEAR FROM p.publishedAt) as year, EXTRACT(MONTH FROM p.publishedAt) as month, COUNT(p) as cnt " +
           "FROM Post p WHERE p.status = 'PUBLISHED' " +
           "GROUP BY EXTRACT(YEAR FROM p.publishedAt), EXTRACT(MONTH FROM p.publishedAt) " +
           "ORDER BY year DESC, month DESC")
    List<Object[]> countPublishedByYearAndMonth();

    @Query("SELECT COUNT(p) FROM Post p WHERE p.category.id = :categoryId")
    long countByCategoryId(@Param("categoryId") Long categoryId);

    @Query("SELECT COUNT(p) FROM Post p JOIN p.tags t WHERE t.id = :tagId")
    long countByTagId(@Param("tagId") Long tagId);

    boolean existsBySlug(String slug);

    List<Post> findByIdInOrderByPublishedAtDesc(List<Long> ids);

    @Query("SELECT p FROM Post p WHERE p.status = 'PUBLISHED' AND " +
           "(LOWER(p.title) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(p.content) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(p.summary) LIKE LOWER(CONCAT('%', :q, '%'))) " +
           "ORDER BY p.publishedAt DESC")
    Page<Post> searchPublished(@Param("q") String q, Pageable pageable);
}
