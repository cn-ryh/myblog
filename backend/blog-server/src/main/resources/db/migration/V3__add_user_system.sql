-- V3__add_user_system.sql
-- Extend users table for regular user registration, add user_id to interactions

-- Extend users table
ALTER TABLE users ADD COLUMN email VARCHAR(200);
ALTER TABLE users ADD COLUMN avatar VARCHAR(500);
ALTER TABLE users ADD COLUMN bio TEXT;
ALTER TABLE users ADD COLUMN enabled BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE users ADD COLUMN email_verified BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE users ADD COLUMN updated_at TIMESTAMP;
ALTER TABLE users ADD CONSTRAINT uk_users_email UNIQUE (email);

-- Set default admin email for existing admin user
UPDATE users SET email = 'admin@blog.local' WHERE username = 'admin';

-- Add user_id to comments (nullable - anonymous comments have null user_id)
ALTER TABLE comments ADD COLUMN user_id BIGINT;
ALTER TABLE comments ADD FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;

-- Add user_id to post_likes (nullable - anonymous likes use visitor_id instead)
ALTER TABLE post_likes ADD COLUMN user_id BIGINT;
ALTER TABLE post_likes ALTER COLUMN visitor_id SET NULL;
ALTER TABLE post_likes ADD FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE post_likes ADD CONSTRAINT uk_post_likes_user UNIQUE (post_id, user_id);

-- Add user_id to post_favorites (nullable - anonymous favorites use visitor_id instead)
ALTER TABLE post_favorites ADD COLUMN user_id BIGINT;
ALTER TABLE post_favorites ALTER COLUMN visitor_id SET NULL;
ALTER TABLE post_favorites ADD FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE post_favorites ADD CONSTRAINT uk_post_favorites_user UNIQUE (post_id, user_id);

-- Email verification tokens
CREATE TABLE email_verification_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token VARCHAR(64) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Password reset tokens
CREATE TABLE password_reset_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token VARCHAR(64) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
