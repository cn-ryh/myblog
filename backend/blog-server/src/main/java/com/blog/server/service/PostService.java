package com.blog.server.service;

import com.blog.plugin.api.PostLifecycleExtension;
import com.blog.plugin.api.PostSnapshot;
import com.blog.server.dto.request.PostRequest;
import com.blog.server.dto.response.ArchiveResponse;
import com.blog.server.dto.response.PostListResponse;
import com.blog.server.dto.response.PostResponse;
import com.blog.server.dto.response.PostSummary;
import com.blog.server.entity.Category;
import com.blog.server.entity.Post;
import com.blog.server.entity.Tag;
import com.blog.server.exception.BadRequestException;
import com.blog.server.exception.ResourceNotFoundException;
import com.blog.server.plugin.BlogPluginManager;
import com.blog.server.repository.CategoryRepository;
import com.blog.server.repository.PostRepository;
import com.blog.server.repository.TagRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class PostService {

    private static final Logger log = LoggerFactory.getLogger(PostService.class);

    private final PostRepository postRepository;
    private final CategoryRepository categoryRepository;
    private final TagRepository tagRepository;
    private final BlogPluginManager pluginManager;

    public PostService(PostRepository postRepository,
                       CategoryRepository categoryRepository,
                       TagRepository tagRepository,
                       BlogPluginManager pluginManager) {
        this.postRepository = postRepository;
        this.categoryRepository = categoryRepository;
        this.tagRepository = tagRepository;
        this.pluginManager = pluginManager;
    }

    public PostListResponse getPublishedPosts(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("publishedAt").descending());
        Page<Post> posts = postRepository.findPublishedPosts(pageable);
        List<PostSummary> items = posts.getContent().stream()
                .map(PostSummary::fromEntity)
                .collect(Collectors.toList());
        return new PostListResponse(items, page, size, posts.getTotalElements(), posts.getTotalPages());
    }

    public PostListResponse getAllPosts(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Post> posts = postRepository.findAll(pageable);
        List<PostSummary> items = posts.getContent().stream()
                .map(PostSummary::fromEntity)
                .collect(Collectors.toList());
        return new PostListResponse(items, page, size, posts.getTotalElements(), posts.getTotalPages());
    }

    public PostListResponse getPostsByCategory(String categorySlug, int page, int size) {
        Category category = categoryRepository.findBySlug(categorySlug)
                .orElseThrow(() -> new ResourceNotFoundException("Category", categorySlug));
        Pageable pageable = PageRequest.of(page, size, Sort.by("publishedAt").descending());
        Page<Post> posts = postRepository.findPublishedByCategoryId(category.getId(), pageable);
        List<PostSummary> items = posts.getContent().stream()
                .map(PostSummary::fromEntity)
                .collect(Collectors.toList());
        return new PostListResponse(items, page, size, posts.getTotalElements(), posts.getTotalPages());
    }

    public PostListResponse getPostsByTag(String tagSlug, int page, int size) {
        Tag tag = tagRepository.findBySlug(tagSlug)
                .orElseThrow(() -> new ResourceNotFoundException("Tag", tagSlug));
        Pageable pageable = PageRequest.of(page, size, Sort.by("publishedAt").descending());
        Page<Post> posts = postRepository.findPublishedByTagId(tag.getId(), pageable);
        List<PostSummary> items = posts.getContent().stream()
                .map(PostSummary::fromEntity)
                .collect(Collectors.toList());
        return new PostListResponse(items, page, size, posts.getTotalElements(), posts.getTotalPages());
    }

    public PostResponse getPostBySlug(String slug) {
        Post post = postRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Post", slug));
        return PostResponse.fromEntity(post);
    }

    public PostResponse getPostById(Long id) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post", id));
        return PostResponse.fromEntity(post);
    }

    public ArchiveResponse getArchives() {
        List<Object[]> rows = postRepository.countPublishedByYearAndMonth();

        Map<Integer, List<ArchiveResponse.ArchiveMonth>> yearMonths = new LinkedHashMap<>();
        for (Object[] row : rows) {
            int year = ((Number) row[0]).intValue();
            int month = ((Number) row[1]).intValue();
            long count = ((Number) row[2]).longValue();
            yearMonths.computeIfAbsent(year, k -> new ArrayList<>())
                    .add(new ArchiveResponse.ArchiveMonth(month, (int) count));
        }

        List<ArchiveResponse.ArchiveYear> archiveYears = new ArrayList<>();
        for (Map.Entry<Integer, List<ArchiveResponse.ArchiveMonth>> entry : yearMonths.entrySet()) {
            archiveYears.add(new ArchiveResponse.ArchiveYear(entry.getKey(), entry.getValue()));
        }
        return new ArchiveResponse(archiveYears);
    }

    @Transactional
    public PostResponse create(PostRequest request) {
        Post post = new Post();
        applyRequest(post, request);

        String slug = request.getSlug() != null && !request.getSlug().isBlank()
                ? toSlug(request.getSlug()) : toSlug(request.getTitle());
        if (postRepository.existsBySlug(slug)) {
            throw new BadRequestException("Post slug already exists: " + slug);
        }
        post.setSlug(slug);

        boolean publishing = Post.PostStatus.PUBLISHED.name().equals(request.getStatus());
        if (publishing) {
            post.setPublishedAt(LocalDateTime.now());
        }

        // Fire beforePublish hooks
        if (publishing) {
            PostSnapshot snapshot = toSnapshot(post);
            fireBeforePublish(snapshot);
        }

        post = postRepository.save(post);

        // Fire afterPublish hooks
        if (publishing) {
            PostSnapshot snapshot = toSnapshot(post);
            fireAfterPublish(snapshot);
        }

        return PostResponse.fromEntity(post);
    }

    @Transactional
    public PostResponse update(Long id, PostRequest request) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post", id));

        boolean wasNotPublished = post.getStatus() != Post.PostStatus.PUBLISHED;
        boolean nowPublishing = Post.PostStatus.PUBLISHED.name().equals(request.getStatus());

        applyRequest(post, request);

        if (request.getSlug() != null && !request.getSlug().isBlank()) {
            String newSlug = toSlug(request.getSlug());
            // Check slug uniqueness excluding current post
            if (!newSlug.equals(post.getSlug()) && postRepository.existsBySlug(newSlug)) {
                throw new BadRequestException("Post slug already exists: " + newSlug);
            }
            post.setSlug(newSlug);
        }

        if (nowPublishing && post.getPublishedAt() == null) {
            post.setPublishedAt(LocalDateTime.now());
        }

        // Fire beforePublish hooks when transitioning to PUBLISHED
        if (wasNotPublished && nowPublishing) {
            PostSnapshot snapshot = toSnapshot(post);
            fireBeforePublish(snapshot);
        }

        post = postRepository.save(post);

        // Fire afterPublish or afterUpdate hooks
        if (wasNotPublished && nowPublishing) {
            PostSnapshot snapshot = toSnapshot(post);
            fireAfterPublish(snapshot);
        } else {
            PostSnapshot snapshot = toSnapshot(post);
            fireAfterUpdate(snapshot);
        }

        return PostResponse.fromEntity(post);
    }

    @Transactional
    public void delete(Long id) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post", id));

        PostSnapshot snapshot = toSnapshot(post);
        fireAfterDelete(snapshot);

        postRepository.deleteById(id);
    }

    private void applyRequest(Post post, PostRequest request) {
        post.setTitle(request.getTitle());
        post.setSummary(request.getSummary());
        post.setContent(request.getContent());
        post.setContentFormat(Post.ContentFormat.valueOf(
                request.getContentFormat() != null ? request.getContentFormat() : "MARKDOWN"));
        post.setCoverImage(request.getCoverImage());
        post.setStatus(Post.PostStatus.valueOf(
                request.getStatus() != null ? request.getStatus() : "DRAFT"));

        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category", request.getCategoryId()));
            post.setCategory(category);
        } else {
            post.setCategory(null);
        }

        if (request.getTagIds() != null && !request.getTagIds().isEmpty()) {
            Set<Tag> tags = new HashSet<>(tagRepository.findAllById(request.getTagIds()));
            post.setTags(tags);
        } else if (request.getTagIds() != null) {
            post.setTags(new HashSet<>());
        }
    }

    private String toSlug(String input) {
        String slug = Normalizer.normalize(input, Normalizer.Form.NFD)
                .replaceAll("[^\\p{ASCII}]", "")
                .replaceAll("[^a-zA-Z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                .replaceAll("-+", "-")
                .toLowerCase(Locale.ENGLISH)
                .trim();
        return slug.isEmpty() ? "post" : slug;
    }

    private PostSnapshot toSnapshot(Post post) {
        PostSnapshot snapshot = new PostSnapshot();
        snapshot.setId(post.getId());
        snapshot.setTitle(post.getTitle());
        snapshot.setSlug(post.getSlug());
        snapshot.setSummary(post.getSummary());
        snapshot.setContent(post.getContent());
        snapshot.setContentFormat(post.getContentFormat().name());
        snapshot.setStatus(post.getStatus().name());
        if (post.getCategory() != null) {
            snapshot.setCategoryId(post.getCategory().getId());
            snapshot.setCategoryName(post.getCategory().getName());
        }
        if (post.getTags() != null) {
            snapshot.setTagIds(post.getTags().stream().map(Tag::getId).collect(Collectors.toList()));
            snapshot.setTagNames(post.getTags().stream().map(Tag::getName).collect(Collectors.toList()));
        }
        snapshot.setPublishedAt(post.getPublishedAt());
        snapshot.setCreatedAt(post.getCreatedAt());
        snapshot.setUpdatedAt(post.getUpdatedAt());
        return snapshot;
    }

    private void fireBeforePublish(PostSnapshot snapshot) {
        for (PostLifecycleExtension ext : pluginManager.getAllPostLifecycleExtensions()) {
            try {
                ext.beforePublish(snapshot);
            } catch (Exception e) {
                log.error("Plugin lifecycle hook beforePublish failed for extension {}", ext.getClass().getName(), e);
            }
        }
    }

    private void fireAfterPublish(PostSnapshot snapshot) {
        for (PostLifecycleExtension ext : pluginManager.getAllPostLifecycleExtensions()) {
            try {
                ext.afterPublish(snapshot);
            } catch (Exception e) {
                log.error("Plugin lifecycle hook afterPublish failed for extension {}", ext.getClass().getName(), e);
            }
        }
    }

    private void fireAfterUpdate(PostSnapshot snapshot) {
        for (PostLifecycleExtension ext : pluginManager.getAllPostLifecycleExtensions()) {
            try {
                ext.afterUpdate(snapshot);
            } catch (Exception e) {
                log.error("Plugin lifecycle hook afterUpdate failed for extension {}", ext.getClass().getName(), e);
            }
        }
    }

    public PostListResponse searchPosts(String q, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("publishedAt").descending());
        Page<Post> posts = postRepository.searchPublished(q, pageable);
        List<PostSummary> items = posts.getContent().stream()
                .map(PostSummary::fromEntity)
                .collect(Collectors.toList());
        return new PostListResponse(items, page, size, posts.getTotalElements(), posts.getTotalPages());
    }

    private void fireAfterDelete(PostSnapshot snapshot) {
        for (PostLifecycleExtension ext : pluginManager.getAllPostLifecycleExtensions()) {
            try {
                ext.afterDelete(snapshot);
            } catch (Exception e) {
                log.error("Plugin lifecycle hook afterDelete failed for extension {}", ext.getClass().getName(), e);
            }
        }
    }
}
