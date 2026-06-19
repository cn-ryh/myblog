package com.blog.server.service;

import com.blog.server.BlogServerApplication;
import com.blog.server.dto.request.TagRequest;
import com.blog.server.dto.response.TagResponse;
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
class TagServiceTest {

    @Autowired
    private TagService tagService;

    private TagRequest makeReq(String name, String slug) {
        TagRequest req = new TagRequest();
        req.setName(name);
        req.setSlug(slug);
        return req;
    }

    @Test
    void testCreate() {
        TagResponse tag = tagService.create(makeReq("Spring Boot", "spring-boot"));
        assertNotNull(tag.getId());
        assertEquals("Spring Boot", tag.getName());
        assertEquals("spring-boot", tag.getSlug());
    }

    @Test
    void testGetAll() {
        tagService.create(makeReq("TagA", "taga"));
        tagService.create(makeReq("TagB", "tagb"));
        List<TagResponse> all = tagService.getAll();
        assertTrue(all.size() >= 2);
    }

    @Test
    void testUpdate() {
        TagResponse created = tagService.create(makeReq("OldTag", "oldtag"));
        TagResponse updated = tagService.update(created.getId(), makeReq("NewTag", "newtag"));
        assertEquals("NewTag", updated.getName());
        assertEquals("newtag", updated.getSlug());
    }

    @Test
    void testDelete() {
        TagResponse created = tagService.create(makeReq("TempTag", "temptag"));
        tagService.delete(created.getId());
        assertThrows(ResourceNotFoundException.class, () -> tagService.getBySlug("temptag"));
    }
}
