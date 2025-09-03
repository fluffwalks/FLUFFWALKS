package com.fluffwalks.backend.features.users.controller;

import com.fluffwalks.backend.features.users.dto.UserProfileResponse;
import com.fluffwalks.backend.features.users.dto.UserProfileUpdateRequest;
import com.fluffwalks.backend.features.users.dto.VerificationSubmissionRequest;
import com.fluffwalks.backend.features.users.dto.VerificationSubmissionResponse;
import com.fluffwalks.backend.features.users.dto.VerificationStatusResponse;
import com.fluffwalks.backend.features.users.dto.PasswordChangeEmailRequest;
import com.fluffwalks.backend.features.users.dto.OtpVerificationRequest;
import com.fluffwalks.backend.features.users.dto.PasswordChangeRequest;
import com.fluffwalks.backend.features.users.dto.PasswordChangeResponse;
import com.fluffwalks.backend.features.users.entity.User;
import com.fluffwalks.backend.features.users.repository.UserRepository;
import com.fluffwalks.backend.features.users.service.UserService;
import com.fluffwalks.backend.shared.exception.ResourceNotFoundException;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/users")
public class UserController {
    private static final Logger log = LoggerFactory.getLogger(UserController.class);
    private final UserRepository userRepository;
    private final UserService userService;
    
    public UserController(UserRepository userRepository, UserService userService) {
        this.userRepository = userRepository;
        this.userService = userService;
    }

    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        Optional<User> user = userRepository.findById(id);
        return user.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }
    
    @GetMapping("/profile")
    public ResponseEntity<UserProfileResponse> getCurrentUserProfile() {
        try {
            // Get current user from security context
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication == null || !authentication.isAuthenticated()) {
                log.warn("Unauthenticated access attempt to user profile endpoint");
                return ResponseEntity.status(401).build();
            }
            
            String username = authentication.getName();
            log.info("Fetching profile for user: {}", username);
            
            Optional<User> userOpt = userRepository.findByUsername(username);
            if (userOpt.isEmpty()) {
                log.warn("User not found for username: {}", username);
                return ResponseEntity.notFound().build();
            }
            
            User user = userOpt.get();
            log.info("Successfully retrieved profile for user: {}", username);
            
            UserProfileResponse profileResponse = UserProfileResponse.builder()
                    .firstName(user.getFirstName())
                    .lastName(user.getLastName())
                    .email(user.getEmail())
                    .phoneNumber(user.getPhoneNumber())
                    .address(user.getAddress())
                    .gender(user.getGender().name())
                    .adminApprovalStatus(user.getAdminApprovalStatus().name())
                    .verificationStatus(user.getVerificationStatus().name())
                    .role(user.getRole().name())
                    .build();
            
            return ResponseEntity.ok(profileResponse);
            
        } catch (Exception e) {
            log.error("Error fetching user profile: {}", e.getMessage(), e);
            return ResponseEntity.status(500).build();
        }
    }
    
    /**
     * Updates the profile of the currently authenticated user
     * 
     * @param updateRequest The profile update request containing new user data
     * @return ResponseEntity containing the updated user profile response
     */
    @PutMapping("/profile")
    public ResponseEntity<UserProfileResponse> updateCurrentUserProfile(
            @Valid @RequestBody UserProfileUpdateRequest updateRequest) {
        try {
            log.info("Updating profile for current user");
            
            // Update the user profile using the service
            User updatedUser = userService.updateCurrentUserProfile(updateRequest);
            
            // Create response DTO
                                    UserProfileResponse profileResponse = UserProfileResponse.builder()
                                .firstName(updatedUser.getFirstName())
                                .lastName(updatedUser.getLastName())
                                .email(updatedUser.getEmail())
                                .phoneNumber(updatedUser.getPhoneNumber())
                                .address(updatedUser.getAddress())
                                .gender(updatedUser.getGender().name())
                                .adminApprovalStatus(updatedUser.getAdminApprovalStatus().name())
                                .verificationStatus(updatedUser.getVerificationStatus().name())
                                .build();
            
            log.info("Successfully updated profile for user: {}", updatedUser.getUsername());
            return ResponseEntity.ok(profileResponse);
            
        } catch (ResourceNotFoundException e) {
            log.warn("User not found during profile update: {}", e.getMessage());
            return ResponseEntity.notFound().build();
        } catch (IllegalArgumentException e) {
            log.warn("Invalid data provided for profile update: {}", e.getMessage());
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            log.error("Error updating user profile: {}", e.getMessage(), e);
            return ResponseEntity.status(500).build();
        }
    }
    
    /**
     * Gets the verification status of the currently authenticated user
     * 
     * @return ResponseEntity containing the verification status response
     */
    @GetMapping("/verification/status")
    public ResponseEntity<VerificationStatusResponse> getVerificationStatus() {
        try {
            log.info("Getting verification status for current user");
            
            VerificationStatusResponse statusResponse = userService.getVerificationStatus();
            
            log.info("Successfully retrieved verification status");
            return ResponseEntity.ok(statusResponse);
            
        } catch (ResourceNotFoundException e) {
            log.warn("User not found during verification status check: {}", e.getMessage());
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            log.error("Error getting verification status: {}", e.getMessage(), e);
            return ResponseEntity.status(500).build();
        }
    }
    
    /**
     * Submits verification documents for the currently authenticated user
     * 
     * @param verificationRequest The verification submission request
     * @return ResponseEntity containing success message
     */
    @PostMapping("/verification/submit")
    public ResponseEntity<VerificationSubmissionResponse> submitVerification(
            @Valid @RequestBody VerificationSubmissionRequest verificationRequest) {
        try {
            log.info("Submitting verification for current user");
            
            userService.submitVerification(verificationRequest);
            
            log.info("Successfully submitted verification");
            VerificationSubmissionResponse response = VerificationSubmissionResponse.builder()
                    .message("Verification submitted successfully. It will be reviewed by our admin team.")
                    .success(true)
                    .build();
            return ResponseEntity.ok(response);
            
        } catch (ResourceNotFoundException e) {
            log.warn("User not found during verification submission: {}", e.getMessage());
            return ResponseEntity.notFound().build();
        } catch (IllegalArgumentException e) {
            log.warn("Invalid verification submission: {}", e.getMessage());
            VerificationSubmissionResponse response = VerificationSubmissionResponse.builder()
                    .message(e.getMessage())
                    .success(false)
                    .build();
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            log.error("Error submitting verification: {}", e.getMessage(), e);
            VerificationSubmissionResponse response = VerificationSubmissionResponse.builder()
                    .message("Failed to submit verification. Please try again.")
                    .success(false)
                    .build();
            return ResponseEntity.status(500).body(response);
        }
    }
    
    /**
     * Initiates password change process by sending OTP to email
     * 
     * @param emailRequest The email request
     * @return ResponseEntity containing success message
     */
    @PostMapping("/password/initiate")
    public ResponseEntity<PasswordChangeResponse> initiatePasswordChange(
            @Valid @RequestBody PasswordChangeEmailRequest emailRequest) {
        try {
            log.info("Initiating password change for email: {}", emailRequest.getEmail());
            
            String message = userService.initiatePasswordChange(emailRequest);
            
            PasswordChangeResponse response = PasswordChangeResponse.builder()
                    .message(message)
                    .success(true)
                    .build();
            
            log.info("Password change initiated successfully for email: {}", emailRequest.getEmail());
            return ResponseEntity.ok(response);
            
        } catch (ResourceNotFoundException e) {
            log.warn("User not found for password change: {}", e.getMessage());
            PasswordChangeResponse response = PasswordChangeResponse.builder()
                    .message(e.getMessage())
                    .success(false)
                    .build();
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            log.error("Error initiating password change: {}", e.getMessage(), e);
            PasswordChangeResponse response = PasswordChangeResponse.builder()
                    .message("Failed to initiate password change. Please try again.")
                    .success(false)
                    .build();
            return ResponseEntity.status(500).body(response);
        }
    }
    
    /**
     * Verifies OTP for password change
     * 
     * @param otpRequest The OTP verification request
     * @return ResponseEntity containing success message
     */
    @PostMapping("/password/verify-otp")
    public ResponseEntity<PasswordChangeResponse> verifyOtpForPasswordChange(
            @Valid @RequestBody OtpVerificationRequest otpRequest) {
        try {
            log.info("Verifying OTP for password change - email: {}", otpRequest.getEmail());
            
            String message = userService.verifyOtpForPasswordChange(otpRequest);
            
            PasswordChangeResponse response = PasswordChangeResponse.builder()
                    .message(message)
                    .success(true)
                    .build();
            
            log.info("OTP verified successfully for email: {}", otpRequest.getEmail());
            return ResponseEntity.ok(response);
            
        } catch (IllegalArgumentException e) {
            log.warn("Invalid OTP for password change: {}", e.getMessage());
            PasswordChangeResponse response = PasswordChangeResponse.builder()
                    .message(e.getMessage())
                    .success(false)
                    .build();
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            log.error("Error verifying OTP for password change: {}", e.getMessage(), e);
            PasswordChangeResponse response = PasswordChangeResponse.builder()
                    .message("Failed to verify OTP. Please try again.")
                    .success(false)
                    .build();
            return ResponseEntity.status(500).body(response);
        }
    }
    
    /**
     * Changes the password after OTP verification
     * 
     * @param passwordRequest The password change request
     * @return ResponseEntity containing success message
     */
    @PostMapping("/password/change")
    public ResponseEntity<PasswordChangeResponse> changePassword(
            @Valid @RequestBody PasswordChangeRequest passwordRequest) {
        try {
            log.info("Changing password for email: {}", passwordRequest.getEmail());
            
            String message = userService.changePassword(passwordRequest);
            
            PasswordChangeResponse response = PasswordChangeResponse.builder()
                    .message(message)
                    .success(true)
                    .build();
            
            log.info("Password changed successfully for email: {}", passwordRequest.getEmail());
            return ResponseEntity.ok(response);
            
        } catch (ResourceNotFoundException e) {
            log.warn("User not found during password change: {}", e.getMessage());
            PasswordChangeResponse response = PasswordChangeResponse.builder()
                    .message(e.getMessage())
                    .success(false)
                    .build();
            return ResponseEntity.badRequest().body(response);
        } catch (IllegalArgumentException e) {
            log.warn("Invalid request for password change: {}", e.getMessage());
            PasswordChangeResponse response = PasswordChangeResponse.builder()
                    .message(e.getMessage())
                    .success(false)
                    .build();
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            log.error("Error changing password: {}", e.getMessage(), e);
            PasswordChangeResponse response = PasswordChangeResponse.builder()
                    .message("Failed to change password. Please try again.")
                    .success(false)
                    .build();
            return ResponseEntity.status(500).body(response);
        }
    }
} 