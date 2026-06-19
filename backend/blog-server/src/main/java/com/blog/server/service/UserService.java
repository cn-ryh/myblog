package com.blog.server.service;

import com.blog.server.config.JwtTokenProvider;
import com.blog.server.dto.request.*;
import com.blog.server.dto.response.AuthResponse;
import com.blog.server.dto.response.UserProfileResponse;
import com.blog.server.entity.EmailVerificationToken;
import com.blog.server.entity.PasswordResetToken;
import com.blog.server.entity.User;
import com.blog.server.exception.BadRequestException;
import com.blog.server.exception.ResourceNotFoundException;
import com.blog.server.exception.UnauthorizedException;
import com.blog.server.repository.EmailVerificationTokenRepository;
import com.blog.server.repository.PasswordResetTokenRepository;
import com.blog.server.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final EmailVerificationTokenRepository emailTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final EmailService emailService;

    public UserService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider tokenProvider,
                       EmailVerificationTokenRepository emailTokenRepository,
                       PasswordResetTokenRepository passwordResetTokenRepository,
                       EmailService emailService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
        this.emailTokenRepository = emailTokenRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.emailService = emailService;
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new UnauthorizedException("Invalid username or password"));

        if (!user.isEnabled()) {
            throw new UnauthorizedException("Account is disabled");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new UnauthorizedException("Invalid username or password");
        }

        String token = tokenProvider.generateToken(user.getUsername());
        return new AuthResponse(token, user.getId(), user.getUsername(),
                user.getDisplayName(), user.getEmail(), user.getAvatar(), user.getRole());
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BadRequestException("Username already taken");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already registered");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setDisplayName(request.getDisplayName() != null ? request.getDisplayName() : request.getUsername());
        user.setRole("USER");
        user.setEnabled(true);
        user.setEmailVerified(false);
        user = userRepository.save(user);

        // Generate verification token
        String token = generateToken();
        EmailVerificationToken vt = new EmailVerificationToken();
        vt.setUserId(user.getId());
        vt.setToken(token);
        vt.setExpiresAt(LocalDateTime.now().plusHours(24));
        emailTokenRepository.save(vt);

        emailService.sendVerificationEmail(user.getEmail(), user.getDisplayName(), token);

        String jwt = tokenProvider.generateToken(user.getUsername());
        return new AuthResponse(jwt, user.getId(), user.getUsername(),
                user.getDisplayName(), user.getEmail(), user.getAvatar(), user.getRole());
    }

    @Transactional
    public void verifyEmail(String token) {
        EmailVerificationToken vt = emailTokenRepository.findByToken(token)
                .orElseThrow(() -> new BadRequestException("Invalid or expired verification token"));

        if (vt.getExpiresAt().isBefore(LocalDateTime.now())) {
            emailTokenRepository.delete(vt);
            throw new BadRequestException("Verification token has expired");
        }

        User user = userRepository.findById(vt.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User", vt.getUserId()));
        user.setEmailVerified(true);
        userRepository.save(user);
        emailTokenRepository.delete(vt);
    }

    @Transactional
    public void resendVerificationEmail(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        if (user.isEmailVerified()) {
            throw new BadRequestException("Email already verified");
        }

        emailTokenRepository.deleteByUserId(userId);

        String token = generateToken();
        EmailVerificationToken vt = new EmailVerificationToken();
        vt.setUserId(user.getId());
        vt.setToken(token);
        vt.setExpiresAt(LocalDateTime.now().plusHours(24));
        emailTokenRepository.save(vt);

        emailService.sendVerificationEmail(user.getEmail(), user.getDisplayName(), token);
    }

    @Transactional
    public UserProfileResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        if (request.getDisplayName() != null) {
            user.setDisplayName(request.getDisplayName());
        }
        if (request.getEmail() != null && !request.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(request.getEmail())) {
                throw new BadRequestException("Email already in use");
            }
            user.setEmail(request.getEmail());
            user.setEmailVerified(false);
        }
        if (request.getAvatar() != null) {
            user.setAvatar(request.getAvatar());
        }
        if (request.getBio() != null) {
            user.setBio(request.getBio());
        }

        user = userRepository.save(user);
        return UserProfileResponse.fromEntity(user);
    }

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadRequestException("No account found with this email"));

        passwordResetTokenRepository.deleteByUserId(user.getId());

        String token = generateToken();
        PasswordResetToken prt = new PasswordResetToken();
        prt.setUserId(user.getId());
        prt.setToken(token);
        prt.setExpiresAt(LocalDateTime.now().plusHours(1));
        passwordResetTokenRepository.save(prt);

        emailService.sendPasswordResetEmail(user.getEmail(), user.getDisplayName(), token);
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        PasswordResetToken prt = passwordResetTokenRepository.findByToken(request.getToken())
                .orElseThrow(() -> new BadRequestException("Invalid or expired reset token"));

        if (prt.getExpiresAt().isBefore(LocalDateTime.now())) {
            passwordResetTokenRepository.delete(prt);
            throw new BadRequestException("Reset token has expired");
        }

        User user = userRepository.findById(prt.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User", prt.getUserId()));
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        passwordResetTokenRepository.delete(prt);
    }

    public UserProfileResponse getUserProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
        return UserProfileResponse.fromEntity(user);
    }

    public UserProfileResponse getUserByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", username));
        return UserProfileResponse.fromEntity(user);
    }

    private String generateToken() {
        byte[] bytes = new byte[32];
        new SecureRandom().nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
