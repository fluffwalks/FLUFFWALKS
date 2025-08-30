package com.fluffwalks.backend.features.auth.controller;

import com.fluffwalks.backend.features.auth.dto.AuthResponse;
import com.fluffwalks.backend.features.auth.dto.LoginRequest;
import com.fluffwalks.backend.features.auth.dto.RegisterRequest;
import com.fluffwalks.backend.features.auth.dto.RefreshTokenRequest;
import com.fluffwalks.backend.features.auth.dto.ChangePasswordRequest;
import com.fluffwalks.backend.features.auth.dto.AadharVerificationRequest;
import com.fluffwalks.backend.features.auth.service.AuthService;
import com.fluffwalks.backend.features.users.entity.User;
import com.fluffwalks.backend.features.users.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@RestController
@RequestMapping("/auth") // Changed to match mobile app calls
@RequiredArgsConstructor
@Slf4j
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;

    // Rate limiting for auth endpoints
    private final ConcurrentHashMap<String, AtomicInteger> authAttempts = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Long> authBlockedIPs = new ConcurrentHashMap<>();

    private static final int MAX_AUTH_ATTEMPTS = 3;
    private static final long AUTH_BLOCK_DURATION_MS = 30 * 60 * 1000; // 30 minutes

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request,
            HttpServletRequest httpRequest) {
        String clientIP = getClientIP(httpRequest);

        // Check rate limiting
        if (isAuthBlocked(clientIP)) {
            log.warn("Rate limited registration attempt from IP: {}", clientIP);
            return ResponseEntity.status(429).body(null);
        }

        log.info("User registration attempt for email: {} from IP: {}", request.getEmail(), clientIP);

        try {
            AuthResponse response = authService.register(request);
            log.info("User registration successful for email: {}", request.getEmail());

            // Reset rate limiting on success
            resetAuthAttempts(clientIP);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            // Increment rate limiting on failure
            incrementAuthAttempts(clientIP);
            throw e;
        }
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        try {
            AuthResponse response = authService.login(request);
            log.info("User login successful for email: {}", request.getEmail());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.warn("Login failed for email {}: {}", request.getEmail(), e.getMessage());
            throw e;
        }
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refreshToken(@Valid @RequestBody RefreshTokenRequest request) {
        try {
            AuthResponse response = authService.refreshToken(request);
            log.info("Token refresh successful");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.warn("Token refresh failed: {}", e.getMessage());
            throw e;
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout(Authentication authentication) {
        if (authentication != null && authentication.isAuthenticated()) {
            String username = authentication.getName();
            authService.logout(username);
            log.info("User logout successful: {}", username);
        }

        Map<String, String> response = new HashMap<>();
        response.put("message", "Logout successful");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/change-password")
    public ResponseEntity<Map<String, Object>> changePassword(
            @RequestBody ChangePasswordRequest request,
            Authentication authentication,
            HttpServletRequest httpRequest) {

        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String username = authentication.getName();

        try {
            log.info("Change password request received for user: {}", username);
            log.info("Content-Type: {}", httpRequest.getContentType());

            // Read the raw request body
            try {
                String rawBody = httpRequest.getReader().lines().collect(java.util.stream.Collectors.joining());
                log.info("Raw request body: {}", rawBody);
            } catch (Exception e) {
                log.warn("Could not read raw request body: {}", e.getMessage());
            }

            log.info("Request data: currentPassword={}, newPassword={}, confirmPassword={}",
                    request.getCurrentPassword() != null ? "***" : "null",
                    request.getNewPassword() != null ? "***" : "null",
                    request.getConfirmPassword() != null ? "***" : "null");
            log.info("Request object: {}", request);

            authService.changePassword(username, request);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Password changed successfully");
            log.info("Password change successful for user: {}", username);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Password change failed for user {}: {}", username, e.getMessage(), e);

            Map<String, Object> response = new HashMap<>();
            response.put("error", e.getMessage());
            response.put("details", e.getClass().getSimpleName());

            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getCurrentUser(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String username = authentication.getName();

        try {
            // Load the full user information from the database
            User user = userRepository.findByUsernameOrEmail(username)
                    .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));

            // Build the response with complete user information
            Map<String, Object> response = new HashMap<>();
            response.put("id", user.getId());
            response.put("username", user.getUsername());
            response.put("email", user.getEmail());
            response.put("firstName", user.getFirstName());
            response.put("lastName", user.getLastName());
            response.put("role", user.getRole().name());
            response.put("phoneNumber", user.getPhoneNumber());
            response.put("profileImageUrl", user.getProfileImageUrl());
            response.put("isEmailVerified", user.getIsEmailVerified());
            response.put("adminApprovalStatus",
                    user.getAdminApprovalStatus() != null ? user.getAdminApprovalStatus().name() : null);
            response.put("location", user.getAddress());
            response.put("gender", user.getGender());
            response.put("authenticated", true);
            response.put("timestamp", java.time.LocalDateTime.now().toString());

            // Debug logging
            log.info("=== USER DATA DEBUG ===");
            log.info("User ID: {}", user.getId());
            log.info("Username: {}", user.getUsername());
            log.info("Admin Approval Status: {}", user.getAdminApprovalStatus());
            log.info("Response adminApprovalStatus: {}", response.get("adminApprovalStatus"));
            log.info("Response keys: {}", response.keySet());
            log.info("=========================");

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error getting current user for {}: {}", username, e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "UP");
        response.put("service", "Authentication Service");
        response.put("timestamp", java.time.LocalDateTime.now().toString());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/test-json")
    public ResponseEntity<Map<String, Object>> testJson(@RequestBody ChangePasswordRequest request) {
        Map<String, Object> response = new HashMap<>();
        response.put("received", true);
        response.put("currentPassword", request.getCurrentPassword() != null ? "***" : "null");
        response.put("newPassword", request.getNewPassword() != null ? "***" : "null");
        response.put("confirmPassword", request.getConfirmPassword() != null ? "***" : "null");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/verify-aadhar")
    public ResponseEntity<Map<String, Object>> verifyAadhar(
            @RequestBody AadharVerificationRequest request,
            Authentication authentication,
            HttpServletRequest httpRequest) {

        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String username = authentication.getName();

        try {
            log.info("Aadhar verification request received for user: {}", username);
            log.info("Content-Type: {}", httpRequest.getContentType());

            // Read the raw request body for debugging
            try {
                String rawBody = httpRequest.getReader().lines().collect(java.util.stream.Collectors.joining());
                log.info("Raw request body: {}", rawBody);
            } catch (Exception e) {
                log.warn("Could not read raw request body: {}", e.getMessage());
            }

            log.info("Request data: aadharNumber={}, fileData={}",
                    request.getAadharNumber() != null ? "***" : "null",
                    request.getFileData() != null ? "***" : "null");

            authService.verifyAadhar(username, request);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Aadhar verification submitted successfully");
            response.put("status", "PENDING");
            log.info("Aadhar verification submitted successfully for user: {}", username);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Aadhar verification failed for user {}: {}", username, e.getMessage(), e);

            Map<String, Object> response = new HashMap<>();
            response.put("error", e.getMessage());
            response.put("details", e.getClass().getSimpleName());

            return ResponseEntity.badRequest().body(response);
        }
    }

    // Rate limiting helper methods
    private String getClientIP(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }

    private boolean isAuthBlocked(String clientIP) {
        Long blockedUntil = authBlockedIPs.get(clientIP);
        if (blockedUntil != null && System.currentTimeMillis() < blockedUntil) {
            return true;
        }
        // Remove expired block
        if (blockedUntil != null) {
            authBlockedIPs.remove(clientIP);
        }
        return false;
    }

    private void incrementAuthAttempts(String clientIP) {
        AtomicInteger attempts = authAttempts.computeIfAbsent(clientIP, k -> new AtomicInteger(0));
        int currentAttempts = attempts.incrementAndGet();

        if (currentAttempts >= MAX_AUTH_ATTEMPTS) {
            long blockUntil = System.currentTimeMillis() + AUTH_BLOCK_DURATION_MS;
            authBlockedIPs.put(clientIP, blockUntil);
            authAttempts.remove(clientIP);
            log.warn("IP {} blocked for {} minutes due to {} failed auth attempts",
                    clientIP, AUTH_BLOCK_DURATION_MS / (60 * 1000), currentAttempts);
        }
    }

    private void resetAuthAttempts(String clientIP) {
        authAttempts.remove(clientIP);
    }
}
