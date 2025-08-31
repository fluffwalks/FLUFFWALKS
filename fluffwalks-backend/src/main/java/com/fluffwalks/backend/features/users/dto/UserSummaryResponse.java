package com.fluffwalks.backend.features.users.dto;

import com.fluffwalks.backend.features.users.entity.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserSummaryResponse {
    
    private Long id;
    private String username;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private String profileImageUrl;
    private User.UserRole role;
    private Boolean isActive;
    
    // Static factory method to convert from User entity
    public static UserSummaryResponse from(User user) {
        if (user == null) return null;
        
        return UserSummaryResponse.builder()
            .id(user.getId())
            .username(user.getUsername())
            .firstName(user.getFirstName())
            .lastName(user.getLastName())
            .email(user.getEmail())
            .phoneNumber(user.getPhoneNumber())
            .profileImageUrl(user.getProfileImageUrl())
            .role(user.getRole())
            .isActive(user.getIsActive())
            .build();
    }
}
