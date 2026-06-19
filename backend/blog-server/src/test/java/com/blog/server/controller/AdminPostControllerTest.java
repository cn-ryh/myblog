package com.blog.server.controller;

import com.blog.server.BlogServerApplication;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(classes = BlogServerApplication.class)
@AutoConfigureMockMvc
@ActiveProfiles("dev")
@Transactional
class AdminPostControllerTest {

    @Autowired
    private MockMvc mockMvc;

    private String adminToken;

    @BeforeEach
    void setUp() throws Exception {
        String response = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"admin123\"}"))
                .andReturn().getResponse().getContentAsString();
        // Parse token from JSON: {"success":true,"data":{"token":"...",...}}
        int tokenStart = response.indexOf("\"token\":\"") + 9;
        int tokenEnd = response.indexOf("\"", tokenStart);
        adminToken = response.substring(tokenStart, tokenEnd);
    }

    @Test
    void testCreateAndListPosts() throws Exception {
        // Create a post
        String createBody = "{\"title\":\"Admin Created Post\",\"slug\":\"admin-created\",\"content\":\"Content here\",\"status\":\"DRAFT\",\"contentFormat\":\"MARKDOWN\"}";

        mockMvc.perform(post("/api/admin/posts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("Authorization", "Bearer " + adminToken)
                        .content(createBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.title").value("Admin Created Post"));

        // List posts
        mockMvc.perform(get("/api/admin/posts")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.items").isArray())
                .andExpect(jsonPath("$.data.total").isNumber());
    }

    @Test
    void testUnauthorizedAccess() throws Exception {
        mockMvc.perform(get("/api/admin/posts"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void testUpdateAndDelete() throws Exception {
        // Create
        String createBody = "{\"title\":\"Update Test\",\"slug\":\"update-test\",\"content\":\"Original\",\"status\":\"DRAFT\"}";

        String createResponse = mockMvc.perform(post("/api/admin/posts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("Authorization", "Bearer " + adminToken)
                        .content(createBody))
                .andReturn().getResponse().getContentAsString();

        String id = createResponse.replaceAll(".*\"id\":(\\d+).*", "$1");

        // Update
        String updateBody = "{\"title\":\"Updated\",\"slug\":\"update-test\",\"content\":\"Updated content\",\"status\":\"PUBLISHED\"}";

        mockMvc.perform(put("/api/admin/posts/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("Authorization", "Bearer " + adminToken)
                        .content(updateBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title").value("Updated"))
                .andExpect(jsonPath("$.data.status").value("PUBLISHED"));

        // Delete
        mockMvc.perform(delete("/api/admin/posts/" + id)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }
}
