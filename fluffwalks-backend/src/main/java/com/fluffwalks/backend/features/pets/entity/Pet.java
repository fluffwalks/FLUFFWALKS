package com.fluffwalks.backend.features.pets.entity;

import com.fluffwalks.backend.features.users.entity.User;
import com.vladmihalcea.hibernate.type.json.JsonType;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Type;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "pets")
public class Pet {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank
    @Column(name = "name", nullable = false)
    private String name;
    
    @NotBlank
    @Column(name = "breed", nullable = false)
    private String breed;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "size")
    private PetSize size;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "gender")
    private PetGender gender;
    
    @Positive
    @Column(name = "age_in_months")
    private Integer ageInMonths;
    
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;
    
    @Column(name = "special_instructions", columnDefinition = "TEXT")
    private String specialInstructions;
    
    // JSONB fields for flexible data storage
    @Type(JsonType.class)
    @Column(name = "photos", columnDefinition = "jsonb")
    private List<PetPhoto> photos;
    
    @Type(JsonType.class)
    @Column(name = "health_info", columnDefinition = "jsonb")
    private PetHealthInfo healthInfo;
    
    @Type(JsonType.class)
    @Column(name = "preferences", columnDefinition = "jsonb")
    private PetPreferences preferences;
    
    @Type(JsonType.class)
    @Column(name = "emergency_contacts", columnDefinition = "jsonb")
    private List<EmergencyContact> emergencyContacts;
    
    @Type(JsonType.class)
    @Column(name = "physical_identification", columnDefinition = "jsonb")
    private PhysicalIdentification physicalIdentification;
    
    @Type(JsonType.class)
    @Column(name = "verification", columnDefinition = "jsonb")
    private PetVerification verification;
    
    @Column(name = "is_active")
    @Builder.Default
    private Boolean isActive = true;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;
    
    @Column(name = "created_at")
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @Column(name = "updated_at")
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();
    
    // Enums
    public enum PetSize {
        SMALL, MEDIUM, LARGE, EXTRA_LARGE
    }
    
    public enum PetGender {
        MALE, FEMALE, UNKNOWN
    }
    
    // Inner classes for JSONB data
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PetPhoto {
        private String id;
        private String url;
        private String description;
        private Boolean isPrimary;
        private String storagePath;
        private Long fileSize;
        private Map<String, Integer> dimensions;
        private LocalDateTime uploadedAt;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VaccinationRecord {
        private String id;
        private String name;
        private LocalDateTime dateGiven;
        private LocalDateTime expiryDate;
        private String administeredBy;
        private String certificateUrl;
        private Boolean isRequired;
        private String batchNumber;
        private String notes;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class HealthCertificate {
        private String id;
        private String type;
        private String title;
        private String issuedBy;
        private LocalDateTime issueDate;
        private LocalDateTime expiryDate;
        private String certificateUrl;
        private String notes;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PetHealthInfo {
        private List<VaccinationRecord> vaccinations;
        private List<String> medicalConditions;
        private List<String> medications;
        private List<String> allergies;
        private LocalDateTime lastVetVisit;
        private String vetClinic;
        private String vetPhone;
        private String emergencyVet;
        private String emergencyVetPhone;
        private List<HealthCertificate> healthCertificates;
        private String notes;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class WalkingPreferences {
        private Integer durationMinutes;
        private String pace; // SLOW, MODERATE, FAST
        private Integer energyLevel; // 1-5
        private String socialBehavior; // FRIENDLY, CAUTIOUS, AGGRESSIVE
        private List<String> specialNeeds;
        private List<String> preferredTerrain; // PAVEMENT, TRAIL, PARK, BEACH
        private List<String> weatherPreferences; // SUNNY, CLOUDY, RAINY, SNOWY
        private Boolean avoidOtherDogs;
        private Boolean leashRequired;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PetPreferences {
        private WalkingPreferences walking;
        private Map<String, Object> feeding;
        private Map<String, Object> grooming;
        private Map<String, Object> training;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EmergencyContact {
        private String name;
        private String relationship;
        private String phone;
        private String email;
        private String address;
        private Boolean isPrimary;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PhysicalIdentification {
        private String microchipNumber;
        private String microchipCompany;
        private LocalDateTime microchipImplantDate;
        private String microchipImplantLocation;
        private List<String> distinctiveMarkings;
        private String collarColor;
        private String collarSize;
        private String idTagNumber;
        private Boolean hasGpsTracker;
        private String tattooLocation;
        private String tattooDescription;
        private LocalDateTime tattooDate;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PetVerification {
        private String verificationStatus; // PENDING, IN_PROGRESS, VERIFIED, REJECTED
        private LocalDateTime submittedAt;
        private String verifiedBy;
        private LocalDateTime verificationDate;
        private List<String> requiredDocuments;
        private List<String> completedDocuments;
        private List<String> pendingDocuments;
        private String verificationNotes;
        private LocalDateTime nextVerificationDate;
        private List<VerificationHistory> verificationHistory;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VerificationHistory {
        private String action;
        private LocalDateTime date;
        private String notes;
        private String performedBy;
    }
}
