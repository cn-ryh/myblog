package com.blog.server.config;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;
    private final Environment environment;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter, Environment environment) {
        this.jwtAuthFilter = jwtAuthFilter;
        this.environment = environment;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> {
                // Public GET endpoints
                auth.requestMatchers(HttpMethod.GET, "/api/posts/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/categories/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/tags/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/archives/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/settings/public/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/plugins/widgets/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/comments").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/friends").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/statistics").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/users/*/profile").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/users/by-username/**").permitAll()

                    // Public POST endpoints
                    .requestMatchers(HttpMethod.POST, "/api/comments").permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/auth/login").permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/auth/register").permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/auth/verify-email").permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/auth/forgot-password").permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/auth/reset-password").permitAll()

                    // Public interaction endpoints (auth handled in controllers)
                    .requestMatchers(HttpMethod.GET, "/api/posts/*/interactions").permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/posts/*/like").permitAll()
                    .requestMatchers(HttpMethod.DELETE, "/api/posts/*/like").permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/posts/*/favorite").permitAll()
                    .requestMatchers(HttpMethod.DELETE, "/api/posts/*/favorite").permitAll()

                    // Public plugin actions
                    .requestMatchers(HttpMethod.POST, "/api/plugins/public/actions/**").permitAll();

                // Authenticated user endpoints (USER or ADMIN)
                auth.requestMatchers("/api/auth/me").hasAnyRole("USER", "ADMIN")
                    .requestMatchers("/api/auth/profile").hasAnyRole("USER", "ADMIN")
                    .requestMatchers("/api/auth/change-password").hasAnyRole("USER", "ADMIN")
                    .requestMatchers("/api/auth/resend-verification").hasAnyRole("USER", "ADMIN")
                    .requestMatchers("/api/users/me/**").hasAnyRole("USER", "ADMIN");

                // H2 Console only in dev profile
                if (Arrays.asList(environment.getActiveProfiles()).contains("dev")) {
                    auth.requestMatchers("/h2-console/**").permitAll();
                }

                // Everything else requires ADMIN role
                auth.anyRequest().hasRole("ADMIN");
            })
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint(authenticationEntryPoint())
                .accessDeniedHandler(accessDeniedHandler())
            )
            .headers(headers -> headers.frameOptions(frame -> frame.sameOrigin())) // H2 console frames
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public AuthenticationEntryPoint authenticationEntryPoint() {
        return (request, response, authException) -> {
            response.setContentType("application/json;charset=UTF-8");
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("{\"success\":false,\"error\":{\"code\":\"UNAUTHORIZED\",\"message\":\"Authentication required\"}}");
        };
    }

    @Bean
    public AccessDeniedHandler accessDeniedHandler() {
        return (request, response, accessDeniedException) -> {
            response.setContentType("application/json;charset=UTF-8");
            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            response.getWriter().write("{\"success\":false,\"error\":{\"code\":\"FORBIDDEN\",\"message\":\"Access denied\"}}");
        };
    }
}
