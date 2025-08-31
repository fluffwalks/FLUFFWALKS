package com.fluffwalks.backend.features.pets.dto;

import com.fluffwalks.backend.features.pets.entity.Pet;
import com.fluffwalks.backend.features.users.dto.UserSummaryResponse;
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
public class PetResponse {
    
    private Long id;
    private String name;
    private String breed;
    private Pet.PetSize size;
    private Pet.PetGender gender;
    private Integer ageInMonths;
    private String description;
    private String specialInstructions;
    
    // JSONB data
    private List<PetPhotoResponse> photos;
    private PetHealthInfoResponse healthInfo;
    private PetPreferencesResponse preferences;
    private List<EmergencyContactResponse> emergencyContacts;
    private PhysicalIdentificationResponse physicalIdentification;
    private PetVerificationResponse verification;
    
    private Boolean isActive;
    private UserSummaryResponse owner;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Inner DTOs for JSONB data
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PetPhotoResponse {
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
    public static class VaccinationRecordResponse {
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
    public static class HealthCertificateResponse {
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
    public static class PetHealthInfoResponse {
        private List<VaccinationRecordResponse> vaccinations;
        private List<String> medicalConditions;
        private List<String> medications;
        private List<String> allergies;
        private LocalDateTime lastVetVisit;
        private String vetClinic;
        private String vetPhone;
        private String emergencyVet;
        private String emergencyVetPhone;
        private List<HealthCertificateResponse> healthCertificates;
        private String notes;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class WalkingPreferencesResponse {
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
    public static class PetPreferencesResponse {
        private WalkingPreferencesResponse walking;
        private Map<String, Object> feeding;
        private Map<String, Object> grooming;
        private Map<String, Object> training;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EmergencyContactResponse {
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
    public static class PhysicalIdentificationResponse {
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
    public static class PetVerificationResponse {
        private String verificationStatus;
        private LocalDateTime submittedAt;
        private String verifiedBy;
        private LocalDateTime verificationDate;
        private List<String> requiredDocuments;
        private List<String> completedDocuments;
        private List<String> pendingDocuments;
        private String verificationNotes;
        private LocalDateTime nextVerificationDate;
        private List<VerificationHistoryResponse> verificationHistory;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VerificationHistoryResponse {
        private String action;
        private LocalDateTime date;
        private String notes;
        private String performedBy;
    }
    
    // Static factory method to convert from Pet entity
    public static PetResponse from(Pet pet) {
        return PetResponse.builder()
            .id(pet.getId())
            .name(pet.getName())
            .breed(pet.getBreed())
            .size(pet.getSize())
            .gender(pet.getGender())
            .ageInMonths(pet.getAgeInMonths())
            .description(pet.getDescription())
            .specialInstructions(pet.getSpecialInstructions())
            .photos(convertPhotos(pet.getPhotos()))
            .healthInfo(convertHealthInfo(pet.getHealthInfo()))
            .preferences(convertPreferences(pet.getPreferences()))
            .emergencyContacts(convertEmergencyContacts(pet.getEmergencyContacts()))
            .physicalIdentification(convertPhysicalIdentification(pet.getPhysicalIdentification()))
            .verification(convertVerification(pet.getVerification()))
            .isActive(pet.getIsActive())
            .owner(UserSummaryResponse.from(pet.getOwner()))
            .createdAt(pet.getCreatedAt())
            .updatedAt(pet.getUpdatedAt())
            .build();
    }
    
    private static List<PetPhotoResponse> convertPhotos(List<Pet.PetPhoto> photos) {
        if (photos == null) return null;
        return photos.stream()
            .map(photo -> PetPhotoResponse.builder()
                .id(photo.getId())
                .url(photo.getUrl())
                .description(photo.getDescription())
                .isPrimary(photo.getIsPrimary())
                .storagePath(photo.getStoragePath())
                .fileSize(photo.getFileSize())
                .dimensions(photo.getDimensions())
                .uploadedAt(photo.getUploadedAt())
                .build())
            .toList();
    }
    
    private static PetHealthInfoResponse convertHealthInfo(Pet.PetHealthInfo healthInfo) {
        if (healthInfo == null) return null;
        return PetHealthInfoResponse.builder()
            .vaccinations(convertVaccinations(healthInfo.getVaccinations()))
            .medicalConditions(healthInfo.getMedicalConditions())
            .medications(healthInfo.getMedications())
            .allergies(healthInfo.getAllergies())
            .lastVetVisit(healthInfo.getLastVetVisit())
            .vetClinic(healthInfo.getVetClinic())
            .vetPhone(healthInfo.getVetPhone())
            .emergencyVet(healthInfo.getEmergencyVet())
            .emergencyVetPhone(healthInfo.getEmergencyVetPhone())
            .healthCertificates(convertHealthCertificates(healthInfo.getHealthCertificates()))
            .notes(healthInfo.getNotes())
            .build();
    }
    
    private static List<VaccinationRecordResponse> convertVaccinations(List<Pet.VaccinationRecord> vaccinations) {
        if (vaccinations == null) return null;
        return vaccinations.stream()
            .map(vax -> VaccinationRecordResponse.builder()
                .id(vax.getId())
                .name(vax.getName())
                .dateGiven(vax.getDateGiven())
                .expiryDate(vax.getExpiryDate())
                .administeredBy(vax.getAdministeredBy())
                .certificateUrl(vax.getCertificateUrl())
                .isRequired(vax.getIsRequired())
                .batchNumber(vax.getBatchNumber())
                .notes(vax.getNotes())
                .build())
            .toList();
    }
    
    private static List<HealthCertificateResponse> convertHealthCertificates(List<Pet.HealthCertificate> certificates) {
        if (certificates == null) return null;
        return certificates.stream()
            .map(cert -> HealthCertificateResponse.builder()
                .id(cert.getId())
                .type(cert.getType())
                .title(cert.getTitle())
                .issuedBy(cert.getIssuedBy())
                .issueDate(cert.getIssueDate())
                .expiryDate(cert.getExpiryDate())
                .certificateUrl(cert.getCertificateUrl())
                .notes(cert.getNotes())
                .build())
            .toList();
    }
    
    private static PetPreferencesResponse convertPreferences(Pet.PetPreferences preferences) {
        if (preferences == null) return null;
        return PetPreferencesResponse.builder()
            .walking(convertWalkingPreferences(preferences.getWalking()))
            .feeding(preferences.getFeeding())
            .grooming(preferences.getGrooming())
            .training(preferences.getTraining())
            .build();
    }
    
    private static WalkingPreferencesResponse convertWalkingPreferences(Pet.WalkingPreferences walking) {
        if (walking == null) return null;
        return WalkingPreferencesResponse.builder()
            .durationMinutes(walking.getDurationMinutes())
            .pace(walking.getPace())
            .energyLevel(walking.getEnergyLevel())
            .socialBehavior(walking.getSocialBehavior())
            .specialNeeds(walking.getSpecialNeeds())
            .preferredTerrain(walking.getPreferredTerrain())
            .weatherPreferences(walking.getWeatherPreferences())
            .avoidOtherDogs(walking.getAvoidOtherDogs())
            .leashRequired(walking.getLeashRequired())
            .build();
    }
    
    private static List<EmergencyContactResponse> convertEmergencyContacts(List<Pet.EmergencyContact> contacts) {
        if (contacts == null) return null;
        return contacts.stream()
            .map(contact -> EmergencyContactResponse.builder()
                .name(contact.getName())
                .relationship(contact.getRelationship())
                .phone(contact.getPhone())
                .email(contact.getEmail())
                .address(contact.getAddress())
                .isPrimary(contact.getIsPrimary())
                .build())
            .toList();
    }
    
    private static PhysicalIdentificationResponse convertPhysicalIdentification(Pet.PhysicalIdentification identification) {
        if (identification == null) return null;
        return PhysicalIdentificationResponse.builder()
            .microchipNumber(identification.getMicrochipNumber())
            .microchipCompany(identification.getMicrochipCompany())
            .microchipImplantDate(identification.getMicrochipImplantDate())
            .microchipImplantLocation(identification.getMicrochipImplantLocation())
            .distinctiveMarkings(identification.getDistinctiveMarkings())
            .collarColor(identification.getCollarColor())
            .collarSize(identification.getCollarSize())
            .idTagNumber(identification.getIdTagNumber())
            .hasGpsTracker(identification.getHasGpsTracker())
            .tattooLocation(identification.getTattooLocation())
            .tattooDescription(identification.getTattooDescription())
            .tattooDate(identification.getTattooDate())
            .build();
    }
    
    private static PetVerificationResponse convertVerification(Pet.PetVerification verification) {
        if (verification == null) return null;
        return PetVerificationResponse.builder()
            .verificationStatus(verification.getVerificationStatus())
            .submittedAt(verification.getSubmittedAt())
            .verifiedBy(verification.getVerifiedBy())
            .verificationDate(verification.getVerificationDate())
            .requiredDocuments(verification.getRequiredDocuments())
            .completedDocuments(verification.getCompletedDocuments())
            .pendingDocuments(verification.getPendingDocuments())
            .verificationNotes(verification.getVerificationNotes())
            .nextVerificationDate(verification.getNextVerificationDate())
            .verificationHistory(convertVerificationHistory(verification.getVerificationHistory()))
            .build();
    }
    
    private static List<VerificationHistoryResponse> convertVerificationHistory(List<Pet.VerificationHistory> history) {
        if (history == null) return null;
        return history.stream()
            .map(h -> VerificationHistoryResponse.builder()
                .action(h.getAction())
                .date(h.getDate())
                .notes(h.getNotes())
                .performedBy(h.getPerformedBy())
                .build())
            .toList();
    }
}

