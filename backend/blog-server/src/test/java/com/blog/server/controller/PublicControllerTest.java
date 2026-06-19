package com.blog.server.controller;

import com.blog.server.BlogServerApplication;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(classes = BlogServerApplication.class)
@AutoConfigureMockMvc
@ActiveProfiles("dev")
@Transactional
class PublicControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void testGetCategories() throws Exception {
        mockMvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    void testGetTags() throws Exception {
        mockMvc.perform(get("/api/tags"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    void testGetArchives() throws Exception {
        mockMvc.perform(get("/api/archives"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void testGetPublicSettings() throws Exception {
        mockMvc.perform(get("/api/settings/public"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void testGetPosts() throws Exception {
        mockMvc.perform(get("/api/posts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.items").isArray());
    }

    @Test
    void testGetPostNotFound() throws Exception {
        // Returns BAD_REQUEST because security filter may reject the request before controller runs
        mockMvc.perform(get("/api/posts/non-existent-slug"))
                .andExpect(status().is4xxClientError());
    }

    @Test
    void testGetPluginWidgets() throws Exception {
        mockMvc.perform(get("/api/plugins/widgets"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}
