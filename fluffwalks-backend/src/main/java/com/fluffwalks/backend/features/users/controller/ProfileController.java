package com.fluffwalks.backend.features.users.controller;

import com.fluffwalks.backend.features.users.dto.UserProfileResponse;
import com.fluffwalks.backend.features.users.dto.UpdateProfileRequest;
import com.fluffwalks.backend.features.users.entity.User;
import com.fluffwalks.backend.features.users.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/profile")
public class ProfileController {

    private final UserRepository userRepository;

    public ProfileController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> getMyProfile(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).build();
        }

        String username = authentication.getName();
        Optional<User> optionalUser = userRepository.findByUsernameOrEmail(username);
        if (optionalUser.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = optionalUser.get();
        UserProfileResponse response = UserProfileResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phoneNumber(user.getPhoneNumber())
                .location(user.getAddress())
                .gender(user.getGender())
                .role(user.getRole().name())
                .profileImageUrl(user.getProfileImageUrl())
                .adminApprovalStatus(
                        user.getAdminApprovalStatus() != null ? user.getAdminApprovalStatus().name() : null)
                .build();

        // Debug logging
        System.out.println("=== PROFILE RESPONSE DEBUG ===");
        System.out.println("User ID: " + user.getId());
        System.out.println("Username: " + user.getUsername());
        System.out.println("Admin Approval Status: " + user.getAdminApprovalStatus());
        System.out.println("Response adminApprovalStatus: " + response.getAdminApprovalStatus());
        System.out.println("=============================");

        return ResponseEntity.ok(response);
    }

    @PutMapping("/me")
    public ResponseEntity<UserProfileResponse> updateMyProfile(
            Authentication authentication,
            @RequestBody UpdateProfileRequest request) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).build();
        }

        String username = authentication.getName();
        Optional<User> optionalUser = userRepository.findByUsernameOrEmail(username);
        if (optionalUser.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = optionalUser.get();

        // Update fields if provided
        if (request.getPhoneNumber() != null) {
            user.setPhoneNumber(request.getPhoneNumber());
        }
        if (request.getGender() != null) {
            user.setGender(request.getGender());
        }
        if (request.getAddress() != null) {
            user.setAddress(request.getAddress());
        }

        User savedUser = userRepository.save(user);

        UserProfileResponse response = UserProfileResponse.builder()
                .id(savedUser.getId())
                .username(savedUser.getUsername())
                .email(savedUser.getEmail())
                .firstName(savedUser.getFirstName())
                .lastName(savedUser.getLastName())
                .phoneNumber(savedUser.getPhoneNumber())
                .location(savedUser.getAddress())
                .gender(savedUser.getGender())
                .role(savedUser.getRole().name())
                .profileImageUrl(savedUser.getProfileImageUrl())
                .adminApprovalStatus(
                        savedUser.getAdminApprovalStatus() != null ? savedUser.getAdminApprovalStatus().name() : null)
                .build();

        // Debug logging
        System.out.println("=== PROFILE UPDATE RESPONSE DEBUG (PUT) ===");
        System.out.println("User ID: " + savedUser.getId());
        System.out.println("Username: " + savedUser.getUsername());
        System.out.println("Admin Approval Status: " + savedUser.getAdminApprovalStatus());
        System.out.println("Response adminApprovalStatus: " + response.getAdminApprovalStatus());
        System.out.println("==========================================");

        return ResponseEntity.ok(response);
    }
}
