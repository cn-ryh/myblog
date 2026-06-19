package com.blog.server.service;

import com.blog.server.BlogServerApplication;
import com.blog.server.dto.request.LoginRequest;
import com.blog.server.dto.response.AuthResponse;
import com.blog.server.exception.UnauthorizedException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(classes = BlogServerApplication.class)
@ActiveProfiles("dev")
@Transactional
class UserServiceTest {

    @Autowired
    private UserService userService;

    @Test
    void testLoginSuccess() {
        LoginRequest request = new LoginRequest();
        request.setUsername("admin");
        request.setPassword("admin123");

        AuthResponse response = userService.login(request);
        assertNotNull(response.getToken());
        assertEquals("admin", response.getUsername());
    }

    @Test
    void testLoginWrongPassword() {
        LoginRequest request = new LoginRequest();
        request.setUsername("admin");
        request.setPassword("wrongpassword");

        assertThrows(UnauthorizedException.class, () -> userService.login(request));
    }

    @Test
    void testLoginUnknownUser() {
        LoginRequest request = new LoginRequest();
        request.setUsername("unknown_user");
        request.setPassword("test123");

        assertThrows(UnauthorizedException.class, () -> userService.login(request));
    }
}
