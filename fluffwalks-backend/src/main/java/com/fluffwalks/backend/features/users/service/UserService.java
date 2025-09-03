package com.fluffwalks.backend.features.users.service;

import com.fluffwalks.backend.features.users.dto.UserProfileUpdateRequest;
import com.fluffwalks.backend.features.users.dto.VerificationSubmissionRequest;
import com.fluffwalks.backend.features.users.dto.VerificationStatusResponse;
import com.fluffwalks.backend.features.users.dto.PasswordChangeEmailRequest;
import com.fluffwalks.backend.features.users.dto.OtpVerificationRequest;
import com.fluffwalks.backend.features.users.dto.PasswordChangeRequest;
import com.fluffwalks.backend.features.users.entity.User;
import com.fluffwalks.backend.features.users.repository.UserRepository;
import com.fluffwalks.backend.shared.exception.ResourceNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class UserService {

    private static final Logger log = LoggerFactory.getLogger(UserService.class);
    private final UserRepository userRepository;
    private final OtpService otpService;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, OtpService otpService, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.otpService = otpService;
        this.passwordEncoder = passwordEncoder;
    }
    
    /**
     * Updates the profile of the currently authenticated user
     * 
     * @param updateRequest The profile update request containing new user data
     * @return The updated user entity
     * @throws ResourceNotFoundException if the user is not found
     */
    @Transactional
    public User updateCurrentUserProfile(UserProfileUpdateRequest updateRequest) {
        // Get current user from security context
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            log.warn("Unauthenticated access attempt to update user profile");
            throw new ResourceNotFoundException("User not authenticated");
        }
        
        String username = authentication.getName();
        log.info("Updating profile for user: {}", username);
        
        // Find the user
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isEmpty()) {
            log.warn("User not found for username: {}", username);
            throw new ResourceNotFoundException("User not found with username: " + username);
        }
        
        User user = userOpt.get();
        
        // Check if email is being changed and if it's already taken by another user
        if (!user.getEmail().equals(updateRequest.getEmail())) {
            Optional<User> existingUserWithEmail = userRepository.findByEmail(updateRequest.getEmail());
            if (existingUserWithEmail.isPresent() && !existingUserWithEmail.get().getId().equals(user.getId())) {
                log.warn("Email {} is already taken by another user", updateRequest.getEmail());
                throw new IllegalArgumentException("Email is already taken by another user");
            }
        }
        
        // Update user fields
        user.setFirstName(updateRequest.getFirstName());
        user.setLastName(updateRequest.getLastName());
        user.setEmail(updateRequest.getEmail());
        user.setPhoneNumber(updateRequest.getPhoneNumber());
        user.setAddress(updateRequest.getAddress());
        
        // Handle gender update
        if (updateRequest.getGender() != null && !updateRequest.getGender().trim().isEmpty()) {
            try {
                user.setGender(User.Gender.valueOf(updateRequest.getGender().toUpperCase()));
            } catch (IllegalArgumentException e) {
                log.warn("Invalid gender value: {}", updateRequest.getGender());
                throw new IllegalArgumentException("Invalid gender value: " + updateRequest.getGender());
            }
        }
        
        // Update timestamp
        user.setUpdatedAt(LocalDateTime.now());
        
        // Save the updated user
        User savedUser = userRepository.save(user);
        log.info("Successfully updated profile for user: {}", username);
        
        return savedUser;
    }
    
    /**
     * Gets the current authenticated user
     * 
     * @return The current user entity
     * @throws ResourceNotFoundException if the user is not found
     */
    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            log.warn("Unauthenticated access attempt to get current user");
            throw new ResourceNotFoundException("User not authenticated");
        }
        
        String username = authentication.getName();
        log.info("Getting current user: {}", username);
        
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isEmpty()) {
            log.warn("User not found for username: {}", username);
            throw new ResourceNotFoundException("User not found with username: " + username);
        }
        
        return userOpt.get();
    }
    
    /**
     * Submits verification documents for the current user
     * 
     * @param verificationRequest The verification submission request
     * @return The updated user entity
     * @throws ResourceNotFoundException if the user is not found
     */
    @Transactional
    public User submitVerification(VerificationSubmissionRequest verificationRequest) {
        // Get current user from security context
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            log.warn("Unauthenticated access attempt to submit verification");
            throw new ResourceNotFoundException("User not authenticated");
        }
        
        String username = authentication.getName();
        log.info("Submitting verification for user: {}", username);
        
        // Find the user
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isEmpty()) {
            log.warn("User not found for username: {}", username);
            throw new ResourceNotFoundException("User not found with username: " + username);
        }
        
        User user = userOpt.get();
        
        // Check if user can submit verification
        if (user.getVerificationStatus() == User.VerificationStatus.SUBMITTED || 
            user.getVerificationStatus() == User.VerificationStatus.APPROVED) {
            log.warn("User {} already has verification submitted or approved", username);
            throw new IllegalArgumentException("Verification already submitted or approved");
        }
        
        // Update verification fields
        user.setAadharNumber(verificationRequest.getAadharNumber());
        user.setVerificationStatus(User.VerificationStatus.SUBMITTED);
        user.setVerificationSubmittedAt(LocalDateTime.now());
        
        // Update timestamp
        user.setUpdatedAt(LocalDateTime.now());
        
        // Save the updated user
        User savedUser = userRepository.save(user);
        log.info("Successfully submitted verification for user: {}", username);
        
        return savedUser;
    }
    
    /**
     * Gets the verification status for the current user
     * 
     * @return The verification status response
     * @throws ResourceNotFoundException if the user is not found
     */
    public VerificationStatusResponse getVerificationStatus() {
        User user = getCurrentUser();
        
        boolean canSubmit = user.getVerificationStatus() == User.VerificationStatus.PENDING ||
                           user.getVerificationStatus() == User.VerificationStatus.REJECTED;
        
        return VerificationStatusResponse.builder()
                .verificationStatus(user.getVerificationStatus().name())
                .aadharNumber(user.getAadharNumber())
                .submittedAt(user.getVerificationSubmittedAt())
                .approvedAt(user.getVerificationApprovedAt())
                .canSubmit(canSubmit)
                .build();
    }
    
    /**
     * Initiates password change process by sending OTP to email
     * 
     * @param emailRequest The email request
     * @return Success message
     * @throws ResourceNotFoundException if user with email is not found
     */
    public String initiatePasswordChange(PasswordChangeEmailRequest emailRequest) {
        String email = emailRequest.getEmail().toLowerCase().trim();
        log.info("Initiating password change for email: {}", email);
        
        // Check if user exists with this email
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            log.warn("Password change attempted for non-existent email: {}", email);
            throw new ResourceNotFoundException("No account found with this email address");
        }
        
        // Generate and send OTP
        String otp = otpService.generateOtp(email);
        
        log.info("OTP generated for password change - email: {}", email);
        
        // In a real application, you would send the OTP via email
        // For now, we'll just return success message
        return "OTP sent to your email address. Please check your inbox.";
    }
    
    /**
     * Verifies OTP for password change
     * 
     * @param otpRequest The OTP verification request
     * @return Success message if OTP is valid
     * @throws IllegalArgumentException if OTP is invalid or expired
     */
    public String verifyOtpForPasswordChange(OtpVerificationRequest otpRequest) {
        String email = otpRequest.getEmail().toLowerCase().trim();
        String otp = otpRequest.getOtp().trim();
        
        log.info("Verifying OTP for password change - email: {}", email);
        
        // Validate OTP
        if (!otpService.validateOtp(email, otp)) {
            log.warn("Invalid or expired OTP provided for email: {}", email);
            throw new IllegalArgumentException("Invalid or expired OTP. Please request a new one.");
        }
        
        log.info("OTP verified successfully for email: {}", email);
        return "OTP verified successfully. You can now change your password.";
    }
    
    /**
     * Changes the password after OTP verification
     * 
     * @param passwordRequest The password change request
     * @return Success message
     * @throws ResourceNotFoundException if user is not found
     * @throws IllegalArgumentException if OTP is invalid or password requirements not met
     */
    @Transactional
    public String changePassword(PasswordChangeRequest passwordRequest) {
        String email = passwordRequest.getEmail().toLowerCase().trim();
        String otp = passwordRequest.getOtp().trim();
        String newPassword = passwordRequest.getNewPassword();
        
        log.info("Changing password for email: {}", email);
        
        // Verify OTP again
        if (!otpService.validateOtp(email, otp)) {
            log.warn("Invalid or expired OTP during password change for email: {}", email);
            throw new IllegalArgumentException("Invalid or expired OTP. Please request a new one.");
        }
        
        // Find user
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            log.warn("User not found during password change for email: {}", email);
            throw new ResourceNotFoundException("User not found");
        }
        
        User user = userOpt.get();
        
        // Encode and set new password
        String encodedPassword = passwordEncoder.encode(newPassword);
        user.setPassword(encodedPassword);
        user.setUpdatedAt(LocalDateTime.now());
        
        // Save user
        userRepository.save(user);
        
        // Remove OTP after successful password change
        otpService.removeOtp(email);
        
        log.info("Password changed successfully for user: {}", user.getUsername());
        return "Password changed successfully. You can now login with your new password.";
    }
}
