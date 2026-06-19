package com.blog.server.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

/**
 * Development email service that logs verification/reset links to console
 * instead of sending real emails. Activated when blog.email.verification-enabled=false
 * or when no SMTP is configured.
 */
@Service
@ConditionalOnProperty(name = "blog.email.verification-enabled", havingValue = "false", matchIfMissing = true)
public class DevEmailService implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(DevEmailService.class);

    @Override
    public void sendVerificationEmail(String to, String displayName, String token) {
        String link = "http://localhost:3000/verify-email?token=" + token;
        log.info("============================================");
        log.info("Email verification for: {} ({})", displayName, to);
        log.info("Verification link: {}", link);
        log.info("============================================");
    }

    @Override
    public void sendPasswordResetEmail(String to, String displayName, String token) {
        String link = "http://localhost:3000/reset-password?token=" + token;
        log.info("============================================");
        log.info("Password reset for: {} ({})", displayName, to);
        log.info("Reset link: {}", link);
        log.info("============================================");
    }
}
