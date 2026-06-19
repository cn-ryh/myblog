package com.blog.server.service;

public interface EmailService {

    void sendVerificationEmail(String to, String displayName, String token);

    void sendPasswordResetEmail(String to, String displayName, String token);
}
