package com.blog.server.service;

import com.blog.server.BlogServerApplication;
import com.blog.server.dto.request.CategoryRequest;
import com.blog.server.dto.request.PostRequest;
import com.blog.server.dto.request.TagRequest;
import com.blog.server.dto.response.CategoryResponse;
import com.blog.server.dto.response.PostListResponse;
import com.blog.server.dto.response.PostResponse;
import com.blog.server.dto.response.TagResponse;
import com.blog.server.exception.ResourceNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(classes = BlogServerApplication.class)
@ActiveProfiles("dev")
@Transactional
class PostServiceTest {

    @Autowired
    private PostService postService;

    @Autowired
    private CategoryService categoryService;

    @Autowired
    private TagService tagService;

    private Long categoryId;
    private Set<Long> tagIds;

    @BeforeEach
    void setUp() {
        CategoryRequest catReq = new CategoryRequest();
        catReq.setName("Test Cat");
        catReq.setSlug("test-cat");
        catReq.setDescription("Desc");
        catReq.setSortOrder(0);
        CategoryResponse category = categoryService.create(catReq);
        categoryId = category.getId();

        TagRequest tagReq1 = new TagRequest();
        tagReq1.setName("Tag1");
        tagReq1.setSlug("tag1");
        TagResponse tag1 = tagService.create(tagReq1);

        TagRequest tagReq2 = new TagRequest();
        tagReq2.setName("Tag2");
        tagReq2.setSlug("tag2");
        TagResponse tag2 = tagService.create(tagReq2);

        tagIds = Set.of(tag1.getId(), tag2.getId());
    }

    @Test
    void testCreateAndGetPost() {
        PostRequest request = new PostRequest();
        request.setTitle("Test Post");
        request.setSlug("test-post");
        request.setSummary("A test post");
        request.setContent("# Hello World");
        request.setContentFormat("MARKDOWN");
        request.setStatus("DRAFT");
        request.setCategoryId(categoryId);
        request.setTagIds(tagIds);

        PostResponse created = postService.create(request);
        assertNotNull(created.getId());
        assertEquals("Test Post", created.getTitle());
        assertEquals("test-post", created.getSlug());

        PostResponse fetched = postService.getPostById(created.getId());
        assertEquals("Test Post", fetched.getTitle());
        assertEquals("MARKDOWN", fetched.getContentFormat());
        assertNotNull(fetched.getCategory());
        assertEquals("Test Cat", fetched.getCategory().name());
        assertEquals(2, fetched.getTags().size());
    }

    @Test
    void testUpdatePost() {
        PostRequest request = new PostRequest();
        request.setTitle("Original");
        request.setSlug("original-post");
        request.setContent("Original content");
        request.setStatus("DRAFT");
        PostResponse created = postService.create(request);

        PostRequest updateReq = new PostRequest();
        updateReq.setTitle("Updated");
        updateReq.setSlug("original-post");
        updateReq.setContent("Updated content");
        updateReq.setStatus("PUBLISHED");
        updateReq.setCategoryId(categoryId);
        updateReq.setTagIds(tagIds);

        PostResponse updated = postService.update(created.getId(), updateReq);
        assertEquals("Updated", updated.getTitle());
        assertEquals("PUBLISHED", updated.getStatus());
    }

    @Test
    void testDeletePost() {
        PostRequest request = new PostRequest();
        request.setTitle("To Delete");
        request.setSlug("to-delete");
        request.setContent("Content");
        request.setStatus("DRAFT");
        PostResponse created = postService.create(request);

        postService.delete(created.getId());
        assertThrows(ResourceNotFoundException.class, () -> postService.getPostById(created.getId()));
    }

    @Test
    void testPublishedPosts() {
        PostRequest draftReq = new PostRequest();
        draftReq.setTitle("Draft");
        draftReq.setSlug("draft-post");
        draftReq.setContent("Draft");
        draftReq.setStatus("DRAFT");
        postService.create(draftReq);

        PostRequest pubReq = new PostRequest();
        pubReq.setTitle("Published Post");
        pubReq.setSlug("published-post");
        pubReq.setContent("Published");
        pubReq.setStatus("PUBLISHED");
        postService.create(pubReq);

        PostListResponse list = postService.getPublishedPosts(0, 10);
        assertEquals(1, list.getTotal());
        assertEquals("Published Post", list.getItems().get(0).getTitle());

        PostListResponse all = postService.getAllPosts(0, 10);
        assertEquals(2, all.getTotal());
    }

    @Test
    void testGetPostBySlug() {
        PostRequest request = new PostRequest();
        request.setTitle("Slug Test");
        request.setSlug("slug-test");
        request.setContent("Content");
        request.setStatus("PUBLISHED");
        postService.create(request);

        PostResponse fetched = postService.getPostBySlug("slug-test");
        assertEquals("Slug Test", fetched.getTitle());
    }

    @Test
    void testGetPostsByCategory() {
        PostRequest request = new PostRequest();
        request.setTitle("Categorized Post");
        request.setSlug("categorized-post");
        request.setContent("Content");
        request.setStatus("PUBLISHED");
        request.setCategoryId(categoryId);
        postService.create(request);

        PostListResponse list = postService.getPostsByCategory("test-cat", 0, 10);
        assertTrue(list.getTotal() > 0);
        assertEquals("Categorized Post", list.getItems().get(0).getTitle());
    }
}
