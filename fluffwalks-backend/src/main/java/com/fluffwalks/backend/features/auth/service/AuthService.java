package com.fluffwalks.backend.features.auth.service;

import com.fluffwalks.backend.features.auth.dto.AuthResponse;
import com.fluffwalks.backend.features.auth.dto.LoginRequest;
import com.fluffwalks.backend.features.auth.dto.RegisterRequest;
import com.fluffwalks.backend.features.auth.dto.RefreshTokenRequest;
import com.fluffwalks.backend.features.auth.dto.ChangePasswordRequest;
import com.fluffwalks.backend.features.auth.dto.AadharVerificationRequest;
import com.fluffwalks.backend.features.users.entity.User;
import com.fluffwalks.backend.features.users.repository.UserRepository;
import com.fluffwalks.backend.security.jwt.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService implements UserDetailsService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        return userRepository.findByUsernameOrEmail(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with username or email: " + username));
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        try {
            log.info("Starting user registration for email: {}", request.getEmail());

            // Validate password confirmation
            if (!request.getPassword().equals(request.getConfirmPassword())) {
                log.warn("Password mismatch for email: {}", request.getEmail());
                throw new IllegalArgumentException("Passwords do not match");
            }

            log.info("Password validation passed for email: {}", request.getEmail());

            // Check if user already exists
            if (userRepository.existsByEmail(request.getEmail())) {
                log.warn("Email already registered: {}", request.getEmail());
                throw new IllegalArgumentException("Email already registered");
            }

            if (userRepository.existsByUsername(request.getUsername())) {
                log.warn("Username already taken: {}", request.getUsername());
                throw new IllegalArgumentException("Username already taken");
            }

            log.info("User existence checks passed for email: {}", request.getEmail());

            // Validate role
            User.UserRole role;
            try {
                role = User.UserRole.valueOf(request.getRole().toUpperCase());
                log.info("Role validation passed: {}", role);
            } catch (IllegalArgumentException e) {
                log.warn("Invalid role for email {}: {}", request.getEmail(), request.getRole());
                throw new IllegalArgumentException("Invalid user role: " + request.getRole());
            }

            log.info("Creating user entity for email: {}", request.getEmail());

            // Create new user
            User user = User.builder()
                    .username(request.getUsername())
                    .email(request.getEmail())
                    .password(passwordEncoder.encode(request.getPassword()))
                    .firstName(request.getFirstName())
                    .lastName(request.getLastName())
                    .role(role)
                    .phoneNumber(request.getPhoneNumber())
                    .isActive(true)
                    .isEmailVerified(false)
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();

            log.info("User entity built successfully for email: {}", request.getEmail());

            User savedUser = userRepository.save(user);
            log.info("User saved to database successfully: {}", savedUser.getUsername());

            // Generate tokens
            log.info("Generating JWT tokens for user: {}", savedUser.getUsername());
            String accessToken = jwtService.generateAccessToken(savedUser);
            String refreshToken = jwtService.generateRefreshToken(savedUser);
            log.info("JWT tokens generated successfully for user: {}", savedUser.getUsername());

            return buildAuthResponse(accessToken, refreshToken, savedUser);

        } catch (Exception e) {
            log.error("Error during user registration for email {}: {}", request.getEmail(), e.getMessage(), e);
            throw e;
        }
    }

    public AuthResponse login(LoginRequest request) {
        try {
            // Load user details
            UserDetails userDetails = loadUserByUsername(request.getEmail());
            User user = (User) userDetails;

            // Check if account is active
            if (!user.getIsActive()) {
                throw new BadCredentialsException("Account is deactivated");
            }

            // Verify password manually
            if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
                log.warn("Failed login attempt for email: {}", request.getEmail());
                throw new BadCredentialsException("Invalid email or password");
            }

            // Generate tokens
            String accessToken = jwtService.generateAccessToken(userDetails);
            String refreshToken = jwtService.generateRefreshToken(userDetails);

            log.info("User logged in successfully: {}", user.getUsername());

            return buildAuthResponse(accessToken, refreshToken, user);

        } catch (UsernameNotFoundException e) {
            log.warn("Failed login attempt for email: {}", request.getEmail());
            throw new BadCredentialsException("Invalid email or password");
        }
    }

    public AuthResponse refreshToken(RefreshTokenRequest request) {
        try {
            // Extract username from refresh token
            String username = jwtService.extractUsername(request.getRefreshToken());

            if (username == null) {
                throw new IllegalArgumentException("Invalid refresh token");
            }

            // Load user details
            UserDetails userDetails = loadUserByUsername(username);

            // Validate refresh token
            if (!jwtService.isTokenValid(request.getRefreshToken(), userDetails)) {
                throw new IllegalArgumentException("Invalid or expired refresh token");
            }

            // Generate new tokens
            String newAccessToken = jwtService.generateAccessToken(userDetails);
            String newRefreshToken = jwtService.generateRefreshToken(userDetails);

            User user = (User) userDetails;
            log.info("Token refreshed for user: {}", user.getUsername());

            return buildAuthResponse(newAccessToken, newRefreshToken, user);

        } catch (Exception e) {
            log.error("Error refreshing token: {}", e.getMessage());
            throw new IllegalArgumentException("Failed to refresh token");
        }
    }

    private AuthResponse buildAuthResponse(String accessToken, String refreshToken, User user) {
        log.info("=== BUILDING AUTH RESPONSE ===");
        log.info("Access Token: {}",
                accessToken != null ? accessToken.substring(0, Math.min(accessToken.length(), 20)) + "..." : "NULL");
        log.info("Refresh Token: {}",
                refreshToken != null ? refreshToken.substring(0, Math.min(refreshToken.length(), 20)) + "..." : "NULL");
        log.info("User: {}", user.getUsername());
        log.info("=============================");

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(jwtService.getAccessTokenExpiration())
                .user(AuthResponse.UserInfo.builder()
                        .id(user.getId())
                        .username(user.getUsername())
                        .email(user.getEmail())
                        .firstName(user.getFirstName())
                        .lastName(user.getLastName())
                        .role(user.getRole().name())
                        .phoneNumber(user.getPhoneNumber())
                        .profileImageUrl(user.getProfileImageUrl())
                        .isEmailVerified(user.getIsEmailVerified())
                        .adminApprovalStatus(
                                user.getAdminApprovalStatus() != null ? user.getAdminApprovalStatus().name() : null)
                        .build())
                .build();
    }

    public void logout(String username) {
        // In a production environment, you might want to:
        // 1. Add the token to a blacklist
        // 2. Store refresh tokens in Redis with expiration
        // 3. Implement proper token revocation

        log.info("User logged out: {}", username);
    }

    @Transactional
    public void changePassword(String username, ChangePasswordRequest request) {
        try {
            log.info("Starting password change for user: {}", username);

            // Validate password confirmation
            if (!request.getNewPassword().equals(request.getConfirmPassword())) {
                log.warn("Password confirmation mismatch for user: {}", username);
                throw new IllegalArgumentException("New password and confirmation do not match");
            }

            // Check if new password is different from current password
            if (request.getNewPassword().equals(request.getCurrentPassword())) {
                log.warn("New password is same as current password for user: {}", username);
                throw new IllegalArgumentException("New password must be different from current password");
            }

            // Load user
            User user = userRepository.findByUsernameOrEmail(username)
                    .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));

            // Verify current password
            if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
                log.warn("Invalid current password for user: {}", username);
                throw new BadCredentialsException("Current password is incorrect");
            }

            // Validate new password complexity
            if (request.getNewPassword().length() < 8) {
                throw new IllegalArgumentException("New password must be at least 8 characters long");
            }

            // Check if password contains at least one letter and one number
            boolean hasLetter = request.getNewPassword().matches(".*[a-zA-Z].*");
            boolean hasNumber = request.getNewPassword().matches(".*\\d.*");

            if (!hasLetter || !hasNumber) {
                throw new IllegalArgumentException("Password must contain at least one letter and one number");
            }

            // Update password
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
            user.setUpdatedAt(LocalDateTime.now());

            userRepository.save(user);

            log.info("Password changed successfully for user: {}", username);

        } catch (Exception e) {
            log.error("Error changing password for user {}: {}", username, e.getMessage(), e);
            throw e;
        }
    }

    @Transactional
    public void verifyAadhar(String username, AadharVerificationRequest request) {
        try {
            log.info("Starting Aadhar verification for user: {}", username);

            // Load user
            User user = userRepository.findByUsernameOrEmail(username)
                    .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));

            // Check if Aadhar is already verified
            if (user.getAadharNumber() != null) {
                log.warn("Aadhar already verified for user: {}", username);
                throw new IllegalArgumentException("Aadhar number is already verified for this account");
            }

            // Validate Aadhar number format (12 digits)
            if (!request.getAadharNumber().matches("^\\d{12}$")) {
                log.warn("Invalid Aadhar number format for user: {}", username);
                throw new IllegalArgumentException("Aadhar number must be exactly 12 digits");
            }

            // TODO: In a production environment, you would:
            // 1. Encrypt the Aadhar number before storing
            // 2. Validate the Aadhar number against UIDAI API
            // 3. Process and store the uploaded file securely
            // 4. Implement proper file validation and virus scanning

            // For now, we'll store the Aadhar number (should be encrypted in production)
            // In production, use a proper encryption service
            String encryptedAadharNumber = encryptAadharNumber(request.getAadharNumber());

            user.setAadharNumber(encryptedAadharNumber);
            user.setAdminApprovalStatus(User.AdminApprovalStatus.PENDING);
            user.setUpdatedAt(LocalDateTime.now());

            userRepository.save(user);

            log.info("Aadhar verification submitted successfully for user: {}", username);

        } catch (Exception e) {
            log.error("Error verifying Aadhar for user {}: {}", username, e.getMessage(), e);
            throw e;
        }
    }

    private String encryptAadharNumber(String aadharNumber) {
        // TODO: Implement proper encryption
        // For now, we'll use a simple hash (NOT suitable for production)
        // In production, use a proper encryption service like AES or RSA
        return passwordEncoder.encode(aadharNumber);
    }
}
