package com.fluffwalks.backend.features.pets.dto;

import com.fluffwalks.backend.features.pets.entity.Pet;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreatePetRequest {
    
    @NotBlank(message = "Pet name is required")
    private String name;
    
    @NotBlank(message = "Pet breed is required")
    private String breed;
    
    @NotNull(message = "Pet size is required")
    private Pet.PetSize size;
    
    @NotNull(message = "Pet gender is required")
    private Pet.PetGender gender;
    
    @Positive(message = "Age must be positive")
    private Integer ageInMonths;
    
    private String description;
    private String specialInstructions;
    
    // JSONB data
    private List<PetPhotoRequest> photos;
    private PetHealthInfoRequest healthInfo;
    private PetPreferencesRequest preferences;
    private List<EmergencyContactRequest> emergencyContacts;
    private PhysicalIdentificationRequest physicalIdentification;
    
    // Inner DTOs for JSONB data
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PetPhotoRequest {
        private String description;
        private Boolean isPrimary;
        private String storagePath;
        private Long fileSize;
        private Map<String, Integer> dimensions;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VaccinationRecordRequest {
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
    public static class HealthCertificateRequest {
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
    public static class PetHealthInfoRequest {
        private List<VaccinationRecordRequest> vaccinations;
        private List<String> medicalConditions;
        private List<String> medications;
        private List<String> allergies;
        private LocalDateTime lastVetVisit;
        private String vetClinic;
        private String vetPhone;
        private String emergencyVet;
        private String emergencyVetPhone;
        private List<HealthCertificateRequest> healthCertificates;
        private String notes;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class WalkingPreferencesRequest {
        private Integer durationMinutes;
        private String pace;
        private Integer energyLevel;
        private String socialBehavior;
        private List<String> specialNeeds;
        private List<String> preferredTerrain;
        private List<String> weatherPreferences;
        private Boolean avoidOtherDogs;
        private Boolean leashRequired;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PetPreferencesRequest {
        private WalkingPreferencesRequest walking;
        private Map<String, Object> feeding;
        private Map<String, Object> grooming;
        private Map<String, Object> training;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EmergencyContactRequest {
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
    public static class PhysicalIdentificationRequest {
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
}

