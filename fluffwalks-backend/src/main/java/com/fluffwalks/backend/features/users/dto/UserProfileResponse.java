package com.fluffwalks.backend.features.users.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileResponse {

    @JsonProperty("id")
    private Long id;

    @JsonProperty("username")
    private String username;

    @JsonProperty("email")
    private String email;

    @JsonProperty("firstName")
    private String firstName;

    @JsonProperty("lastName")
    private String lastName;

    @JsonProperty("phoneNumber")
    private String phoneNumber;

    @JsonProperty("location")
    private String location;

    @JsonProperty("skills")
    private String skills;

    @JsonProperty("role")
    private String role;

    @JsonProperty("profileImageUrl")
    private String profileImageUrl;

    @JsonProperty("gender")
    private String gender;

    @JsonProperty("adminApprovalStatus")
    private String adminApprovalStatus;
}
