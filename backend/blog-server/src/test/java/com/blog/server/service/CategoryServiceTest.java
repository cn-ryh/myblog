package com.blog.server.service;

import com.blog.server.BlogServerApplication;
import com.blog.server.dto.request.CategoryRequest;
import com.blog.server.dto.response.CategoryResponse;
import com.blog.server.exception.ResourceNotFoundException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(classes = BlogServerApplication.class)
@ActiveProfiles("dev")
@Transactional
class CategoryServiceTest {

    @Autowired
    private CategoryService categoryService;

    private CategoryRequest makeReq(String name, String slug, String desc, int sort) {
        CategoryRequest req = new CategoryRequest();
        req.setName(name);
        req.setSlug(slug);
        req.setDescription(desc);
        req.setSortOrder(sort);
        return req;
    }

    @Test
    void testCreate() {
        CategoryResponse cat = categoryService.create(makeReq("Java", "java", "Java posts", 1));
        assertNotNull(cat.getId());
        assertEquals("Java", cat.getName());
        assertEquals("java", cat.getSlug());
    }

    @Test
    void testGetAll() {
        categoryService.create(makeReq("Cat1", "cat1", null, 0));
        categoryService.create(makeReq("Cat2", "cat2", null, 0));

        List<CategoryResponse> all = categoryService.getAll();
        assertTrue(all.size() >= 2);
    }

    @Test
    void testGetBySlug() {
        categoryService.create(makeReq("Tech", "tech", "Tech articles", 0));
        CategoryResponse cat = categoryService.getBySlug("tech");
        assertEquals("Tech", cat.getName());
    }

    @Test
    void testUpdate() {
        CategoryResponse created = categoryService.create(makeReq("Old", "old", null, 0));
        CategoryResponse updated = categoryService.update(created.getId(), makeReq("New", "new", "Updated", 0));
        assertEquals("New", updated.getName());
        assertEquals("new", updated.getSlug());
    }

    @Test
    void testDelete() {
        CategoryResponse created = categoryService.create(makeReq("Temp", "temp", null, 0));
        categoryService.delete(created.getId());
        assertThrows(ResourceNotFoundException.class, () -> categoryService.getBySlug("temp"));
    }
}
