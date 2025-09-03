package com.fluffwalks.backend.features.users.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "users")
public class User implements UserDetails {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank
    @Column(unique = true)
    private String username;
    
    @Email
    @NotBlank
    @Column(unique = true)
    private String email;
    
    @NotBlank
    private String password;
    
    @NotBlank
    private String firstName;
    
    @NotBlank
    private String lastName;
    
    private String phoneNumber;
    private String profileImageUrl;
    
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Gender gender = Gender.MALE;
    
    @Column(columnDefinition = "TEXT")
    private String address;
    
    @Column(name = "aadhar_number", length = 12)
    private String aadharNumber;
    
    @Column(name = "verification_status")
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private VerificationStatus verificationStatus = VerificationStatus.PENDING;
    
    @Column(name = "verification_submitted_at")
    private LocalDateTime verificationSubmittedAt;
    
    @Column(name = "verification_approved_at")
    private LocalDateTime verificationApprovedAt;
    
    @Column(name = "verification_notes", columnDefinition = "TEXT")
    private String verificationNotes;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "admin_approval_status")
    @Builder.Default
    private AdminApprovalStatus adminApprovalStatus = AdminApprovalStatus.PENDING;
    
    @Column(name = "admin_approval_date")
    private LocalDateTime adminApprovalDate;
    
    @Column(name = "admin_approval_notes", columnDefinition = "TEXT")
    private String adminApprovalNotes;
    
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private UserRole role = UserRole.PET_OWNER;
    
    @Builder.Default
    private Boolean isActive = true;
    
    @Builder.Default
    private Boolean isEmailVerified = false;
    
    @Column(name = "created_at")
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @Column(name = "updated_at")
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();
    
    // UserDetails implementation
    @Override
    public String getUsername() {
        return username;
    }
    
    @Override
    public String getPassword() {
        return password;
    }
    
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }
    
    @Override
    public boolean isAccountNonExpired() {
        return true;
    }
    
    @Override
    public boolean isAccountNonLocked() {
        return true;
    }
    
    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }
    
    @Override
    public boolean isEnabled() {
        return isActive;
    }
    
    public enum UserRole {
        PET_OWNER, WALKER, ADMIN
    }
    
    public enum Gender {
        MALE, FEMALE, TRANSGENDER
    }
    
    public enum AdminApprovalStatus {
        PENDING, APPROVED, REJECTED, UNDER_REVIEW
    }
    
    public enum VerificationStatus {
        PENDING, SUBMITTED, APPROVED, REJECTED, UNDER_REVIEW
    }
}
