package com.fluffwalks.backend.features.pets.service;

import com.fluffwalks.backend.features.pets.dto.CreatePetRequest;
import com.fluffwalks.backend.features.pets.dto.PetResponse;
import com.fluffwalks.backend.features.pets.entity.Pet;
import com.fluffwalks.backend.features.pets.repository.PetRepository;
import com.fluffwalks.backend.features.users.entity.User;
import com.fluffwalks.backend.features.users.repository.UserRepository;
import com.fluffwalks.backend.shared.exception.ResourceNotFoundException;
import com.fluffwalks.backend.shared.exception.UnauthorizedException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class PetService {
    
    private final PetRepository petRepository;
    private final UserRepository userRepository;
    
    /**
     * Create a new pet for a user
     */
    public PetResponse createPet(CreatePetRequest request, Long ownerId) {
        log.info("Creating pet '{}' for owner {}", request.getName(), ownerId);
        
        User owner = userRepository.findById(ownerId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + ownerId));
        
        Pet pet = buildPetFromRequest(request, owner);
        
        // Initialize verification status
        initializePetVerification(pet);
        
        Pet savedPet = petRepository.save(pet);
        log.info("Pet '{}' created successfully with id: {}", savedPet.getName(), savedPet.getId());
        
        return PetResponse.from(savedPet);
    }
    
    /**
     * Get a pet by ID
     */
    @Transactional(readOnly = true)
    public PetResponse getPetById(Long petId, Long userId) {
        log.info("Fetching pet with id: {} for user: {}", petId, userId);
        
        Pet pet = petRepository.findById(petId)
            .orElseThrow(() -> new ResourceNotFoundException("Pet not found with id: " + petId));
        
        // Check if user owns the pet or is admin
        if (!pet.getOwner().getId().equals(userId)) {
            throw new UnauthorizedException("User not authorized to access this pet");
        }
        
        return PetResponse.from(pet);
    }
    
    /**
     * Get all pets for a user
     */
    @Transactional(readOnly = true)
    public List<PetResponse> getPetsByOwner(Long ownerId) {
        log.info("Fetching pets for owner: {}", ownerId);
        
        List<Pet> pets = petRepository.findByOwnerIdAndIsActiveTrueOrderByCreatedAtDesc(ownerId);
        
        return pets.stream()
            .map(PetResponse::from)
            .collect(Collectors.toList());
    }
    
    /**
     * Update a pet
     */
    public PetResponse updatePet(Long petId, CreatePetRequest request, Long userId) {
        log.info("Updating pet with id: {} for user: {}", petId, userId);
        
        Pet existingPet = petRepository.findById(petId)
            .orElseThrow(() -> new ResourceNotFoundException("Pet not found with id: " + petId));
        
        // Check if user owns the pet
        if (!existingPet.getOwner().getId().equals(userId)) {
            throw new UnauthorizedException("User not authorized to update this pet");
        }
        
        // Update pet fields
        updatePetFromRequest(existingPet, request);
        existingPet.setUpdatedAt(LocalDateTime.now());
        
        Pet updatedPet = petRepository.save(existingPet);
        log.info("Pet '{}' updated successfully", updatedPet.getName());
        
        return PetResponse.from(updatedPet);
    }
    
    /**
     * Delete a pet (soft delete)
     */
    public void deletePet(Long petId, Long userId) {
        log.info("Deleting pet with id: {} for user: {}", petId, userId);
        
        Pet pet = petRepository.findById(petId)
            .orElseThrow(() -> new ResourceNotFoundException("Pet not found with id: " + petId));
        
        // Check if user owns the pet
        if (!pet.getOwner().getId().equals(userId)) {
            throw new UnauthorizedException("User not authorized to delete this pet");
        }
        
        pet.setIsActive(false);
        pet.setUpdatedAt(LocalDateTime.now());
        petRepository.save(pet);
        
        log.info("Pet '{}' deleted successfully", pet.getName());
    }
    
    /**
     * Get pets by verification status
     */
    @Transactional(readOnly = true)
    public List<PetResponse> getPetsByVerificationStatus(String status) {
        log.info("Fetching pets with verification status: {}", status);
        
        List<Pet> pets = petRepository.findByVerificationStatus(status);
        
        return pets.stream()
            .map(PetResponse::from)
            .collect(Collectors.toList());
    }
    
    /**
     * Get pets needing verification
     */
    @Transactional(readOnly = true)
    public List<PetResponse> getPetsNeedingVerification() {
        log.info("Fetching pets needing verification");
        
        List<Pet> pets = petRepository.findPetsNeedingVerification();
        
        return pets.stream()
            .map(PetResponse::from)
            .collect(Collectors.toList());
    }
    
    /**
     * Get pets with expired vaccinations
     */
    @Transactional(readOnly = true)
    public List<PetResponse> getPetsWithExpiredVaccinations() {
        log.info("Fetching pets with expired vaccinations");
        
        LocalDateTime now = LocalDateTime.now();
        List<Pet> pets = petRepository.findPetsWithExpiredVaccinations(now);
        
        return pets.stream()
            .map(PetResponse::from)
            .collect(Collectors.toList());
    }
    
    /**
     * Get pets by energy level range
     */
    @Transactional(readOnly = true)
    public List<PetResponse> getPetsByEnergyLevelRange(Integer minEnergy, Integer maxEnergy) {
        log.info("Fetching pets with energy level between {} and {}", minEnergy, maxEnergy);
        
        List<Pet> pets = petRepository.findByMinEnergyLevel(minEnergy);
        
        return pets.stream()
            .filter(pet -> {
                if (pet.getPreferences() != null && pet.getPreferences().getWalking() != null) {
                    Integer energyLevel = pet.getPreferences().getWalking().getEnergyLevel();
                    return energyLevel != null && energyLevel <= maxEnergy;
                }
                return false;
            })
            .map(PetResponse::from)
            .collect(Collectors.toList());
    }
    
    /**
     * Get pets by size and energy level
     */
    @Transactional(readOnly = true)
    public List<PetResponse> getPetsBySizeAndEnergyLevel(Pet.PetSize size, Integer minEnergy, Integer maxEnergy) {
        log.info("Fetching pets with size: {} and energy level between {} and {}", size, minEnergy, maxEnergy);
        
        List<Pet> pets = petRepository.findBySizeAndEnergyLevelRange(size.name(), minEnergy, maxEnergy);
        
        return pets.stream()
            .map(PetResponse::from)
            .collect(Collectors.toList());
    }
    
    /**
     * Get pets by breed
     */
    @Transactional(readOnly = true)
    public List<PetResponse> getPetsByBreed(String breed) {
        log.info("Fetching pets with breed: {}", breed);
        
        List<Pet> pets = petRepository.findByBreedIgnoreCaseContainingAndIsActiveTrue(breed);
        
        return pets.stream()
            .map(PetResponse::from)
            .collect(Collectors.toList());
    }
    
    /**
     * Get pets by age range
     */
    @Transactional(readOnly = true)
    public List<PetResponse> getPetsByAgeRange(Integer minAge, Integer maxAge) {
        log.info("Fetching pets with age between {} and {} months", minAge, maxAge);
        
        List<Pet> pets = petRepository.findByAgeInMonthsBetweenAndIsActiveTrue(minAge, maxAge);
        
        return pets.stream()
            .map(PetResponse::from)
            .collect(Collectors.toList());
    }
    
    /**
     * Get pets by walking pace
     */
    @Transactional(readOnly = true)
    public List<PetResponse> getPetsByWalkingPace(String pace) {
        log.info("Fetching pets with walking pace: {}", pace);
        
        List<Pet> pets = petRepository.findByWalkingPace(pace);
        
        return pets.stream()
            .map(PetResponse::from)
            .collect(Collectors.toList());
    }
    
    /**
     * Get pets by social behavior
     */
    @Transactional(readOnly = true)
    public List<PetResponse> getPetsBySocialBehavior(String behavior) {
        log.info("Fetching pets with social behavior: {}", behavior);
        
        List<Pet> pets = petRepository.findBySocialBehavior(behavior);
        
        return pets.stream()
            .map(PetResponse::from)
            .collect(Collectors.toList());
    }
    
    /**
     * Get pets by preferred terrain
     */
    @Transactional(readOnly = true)
    public List<PetResponse> getPetsByPreferredTerrain(String terrain) {
        log.info("Fetching pets with preferred terrain: {}", terrain);
        
        List<Pet> pets = petRepository.findByPreferredTerrain(terrain);
        
        return pets.stream()
            .map(PetResponse::from)
            .collect(Collectors.toList());
    }
    
    /**
     * Get pets by weather preference
     */
    @Transactional(readOnly = true)
    public List<PetResponse> getPetsByWeatherPreference(String weather) {
        log.info("Fetching pets with weather preference: {}", weather);
        
        List<Pet> pets = petRepository.findByWeatherPreference(weather);
        
        return pets.stream()
            .map(PetResponse::from)
            .collect(Collectors.toList());
    }
    
    /**
     * Get pets with special needs
     */
    @Transactional(readOnly = true)
    public List<PetResponse> getPetsBySpecialNeed(String need) {
        log.info("Fetching pets with special need: {}", need);
        
        List<Pet> pets = petRepository.findBySpecialNeed(need);
        
        return pets.stream()
            .map(PetResponse::from)
            .collect(Collectors.toList());
    }
    
    /**
     * Get pets with verification due
     */
    @Transactional(readOnly = true)
    public List<PetResponse> getPetsWithVerificationDue() {
        log.info("Fetching pets with verification due");
        
        LocalDateTime now = LocalDateTime.now();
        List<Pet> pets = petRepository.findPetsWithVerificationDue(now);
        
        return pets.stream()
            .map(PetResponse::from)
            .collect(Collectors.toList());
    }
    
    /**
     * Get verification statistics
     */
    @Transactional(readOnly = true)
    public VerificationStats getVerificationStats() {
        log.info("Fetching verification statistics");
        
        Long pendingCount = petRepository.countByVerificationStatus("PENDING");
        Long inProgressCount = petRepository.countByVerificationStatus("IN_PROGRESS");
        Long verifiedCount = petRepository.countByVerificationStatus("VERIFIED");
        Long rejectedCount = petRepository.countByVerificationStatus("REJECTED");
        
        return VerificationStats.builder()
            .pending(pendingCount)
            .inProgress(inProgressCount)
            .verified(verifiedCount)
            .rejected(rejectedCount)
            .total(pendingCount + inProgressCount + verifiedCount + rejectedCount)
            .build();
    }
    
    // Helper methods
    
    private Pet buildPetFromRequest(CreatePetRequest request, User owner) {
        return Pet.builder()
            .name(request.getName())
            .breed(request.getBreed())
            .size(request.getSize())
            .gender(request.getGender())
            .ageInMonths(request.getAgeInMonths())
            .description(request.getDescription())
            .specialInstructions(request.getSpecialInstructions())
            .photos(convertPhotoRequests(request.getPhotos()))
            .healthInfo(convertHealthInfoRequest(request.getHealthInfo()))
            .preferences(convertPreferencesRequest(request.getPreferences()))
            .emergencyContacts(convertEmergencyContactRequests(request.getEmergencyContacts()))
            .physicalIdentification(convertPhysicalIdentificationRequest(request.getPhysicalIdentification()))
            .owner(owner)
            .isActive(true)
            .createdAt(LocalDateTime.now())
            .updatedAt(LocalDateTime.now())
            .build();
    }
    
    private void updatePetFromRequest(Pet pet, CreatePetRequest request) {
        pet.setName(request.getName());
        pet.setBreed(request.getBreed());
        pet.setSize(request.getSize());
        pet.setGender(request.getGender());
        pet.setAgeInMonths(request.getAgeInMonths());
        pet.setDescription(request.getDescription());
        pet.setSpecialInstructions(request.getSpecialInstructions());
        pet.setPhotos(convertPhotoRequests(request.getPhotos()));
        pet.setHealthInfo(convertHealthInfoRequest(request.getHealthInfo()));
        pet.setPreferences(convertPreferencesRequest(request.getPreferences()));
        pet.setEmergencyContacts(convertEmergencyContactRequests(request.getEmergencyContacts()));
        pet.setPhysicalIdentification(convertPhysicalIdentificationRequest(request.getPhysicalIdentification()));
    }
    
    private void initializePetVerification(Pet pet) {
        Pet.PetVerification verification = Pet.PetVerification.builder()
            .verificationStatus("PENDING")
            .submittedAt(LocalDateTime.now())
            .requiredDocuments(List.of("clear_photos", "vaccination_records", "health_certificate", "microchip_info"))
            .completedDocuments(List.of())
            .pendingDocuments(List.of("clear_photos", "vaccination_records", "health_certificate", "microchip_info"))
            .verificationHistory(List.of(
                Pet.VerificationHistory.builder()
                    .action("SUBMITTED")
                    .date(LocalDateTime.now())
                    .notes("Initial submission")
                    .performedBy("SYSTEM")
                    .build()
            ))
            .build();
        
        pet.setVerification(verification);
    }
    
    // Conversion methods for DTOs
    private List<Pet.PetPhoto> convertPhotoRequests(List<CreatePetRequest.PetPhotoRequest> photoRequests) {
        if (photoRequests == null) return List.of();
        
        return photoRequests.stream()
            .map(photo -> Pet.PetPhoto.builder()
                .id(UUID.randomUUID().toString())
                .url(photo.getStoragePath()) // This will be updated when file is uploaded
                .description(photo.getDescription())
                .isPrimary(photo.getIsPrimary())
                .storagePath(photo.getStoragePath())
                .fileSize(photo.getFileSize())
                .dimensions(photo.getDimensions())
                .uploadedAt(LocalDateTime.now())
                .build())
            .collect(Collectors.toList());
    }
    
    private Pet.PetHealthInfo convertHealthInfoRequest(CreatePetRequest.PetHealthInfoRequest healthInfoRequest) {
        // Provide default values if healthInfoRequest is null
        if (healthInfoRequest == null) {
            return Pet.PetHealthInfo.builder()
                .vaccinations(List.of())
                .medicalConditions(List.of())
                .medications(List.of())
                .allergies(List.of())
                .lastVetVisit(null)
                .vetClinic(null)
                .vetPhone(null)
                .emergencyVet(null)
                .emergencyVetPhone(null)
                .healthCertificates(List.of())
                .notes(null)
                .build();
        }
        
        return Pet.PetHealthInfo.builder()
            .vaccinations(convertVaccinationRequests(healthInfoRequest.getVaccinations()))
            .medicalConditions(healthInfoRequest.getMedicalConditions())
            .medications(healthInfoRequest.getMedications())
            .allergies(healthInfoRequest.getAllergies())
            .lastVetVisit(healthInfoRequest.getLastVetVisit())
            .vetClinic(healthInfoRequest.getVetClinic())
            .vetPhone(healthInfoRequest.getVetPhone())
            .emergencyVet(healthInfoRequest.getEmergencyVet())
            .emergencyVetPhone(healthInfoRequest.getEmergencyVetPhone())
            .healthCertificates(convertHealthCertificateRequests(healthInfoRequest.getHealthCertificates()))
            .notes(healthInfoRequest.getNotes())
            .build();
    }
    
    private List<Pet.VaccinationRecord> convertVaccinationRequests(List<CreatePetRequest.VaccinationRecordRequest> vaccinationRequests) {
        if (vaccinationRequests == null) return null;
        
        return vaccinationRequests.stream()
            .map(vax -> Pet.VaccinationRecord.builder()
                .id(UUID.randomUUID().toString())
                .name(vax.getName())
                .dateGiven(vax.getDateGiven())
                .expiryDate(vax.getExpiryDate())
                .administeredBy(vax.getAdministeredBy())
                .certificateUrl(vax.getCertificateUrl())
                .isRequired(vax.getIsRequired())
                .batchNumber(vax.getBatchNumber())
                .notes(vax.getNotes())
                .build())
            .collect(Collectors.toList());
    }
    
    private List<Pet.HealthCertificate> convertHealthCertificateRequests(List<CreatePetRequest.HealthCertificateRequest> certificateRequests) {
        if (certificateRequests == null) return List.of();
        
        return certificateRequests.stream()
            .map(cert -> Pet.HealthCertificate.builder()
                .id(UUID.randomUUID().toString())
                .type(cert.getType())
                .title(cert.getTitle())
                .issuedBy(cert.getIssuedBy())
                .issueDate(cert.getIssueDate())
                .expiryDate(cert.getExpiryDate())
                .certificateUrl(cert.getCertificateUrl())
                .notes(cert.getNotes())
                .build())
            .collect(Collectors.toList());
    }
    
    private Pet.PetPreferences convertPreferencesRequest(CreatePetRequest.PetPreferencesRequest preferencesRequest) {
        if (preferencesRequest == null) {
            return Pet.PetPreferences.builder()
                .walking(convertWalkingPreferencesRequest(null))
                .feeding(null)
                .grooming(null)
                .training(null)
                .build();
        }
        
        return Pet.PetPreferences.builder()
            .walking(convertWalkingPreferencesRequest(preferencesRequest.getWalking()))
            .feeding(preferencesRequest.getFeeding())
            .grooming(preferencesRequest.getGrooming())
            .training(preferencesRequest.getTraining())
            .build();
    }
    
    private Pet.WalkingPreferences convertWalkingPreferencesRequest(CreatePetRequest.WalkingPreferencesRequest walkingRequest) {
        if (walkingRequest == null) {
            return Pet.WalkingPreferences.builder()
                .durationMinutes(30)
                .pace("MODERATE")
                .energyLevel(3)
                .socialBehavior("FRIENDLY")
                .specialNeeds(List.of())
                .preferredTerrain(List.of())
                .weatherPreferences(List.of())
                .avoidOtherDogs(false)
                .leashRequired(true)
                .build();
        }
        
        return Pet.WalkingPreferences.builder()
            .durationMinutes(walkingRequest.getDurationMinutes())
            .pace(walkingRequest.getPace())
            .energyLevel(walkingRequest.getEnergyLevel())
            .socialBehavior(walkingRequest.getSocialBehavior())
            .specialNeeds(walkingRequest.getSpecialNeeds())
            .preferredTerrain(walkingRequest.getPreferredTerrain())
            .weatherPreferences(walkingRequest.getWeatherPreferences())
            .avoidOtherDogs(walkingRequest.getAvoidOtherDogs())
            .leashRequired(walkingRequest.getLeashRequired())
            .build();
    }
    
    private List<Pet.EmergencyContact> convertEmergencyContactRequests(List<CreatePetRequest.EmergencyContactRequest> contactRequests) {
        if (contactRequests == null) return List.of();
        
        return contactRequests.stream()
            .map(contact -> Pet.EmergencyContact.builder()
                .name(contact.getName())
                .relationship(contact.getRelationship())
                .phone(contact.getPhone())
                .email(contact.getEmail())
                .address(contact.getAddress())
                .isPrimary(contact.getIsPrimary())
                .build())
            .collect(Collectors.toList());
    }
    
    private Pet.PhysicalIdentification convertPhysicalIdentificationRequest(CreatePetRequest.PhysicalIdentificationRequest identificationRequest) {
        if (identificationRequest == null) {
            return Pet.PhysicalIdentification.builder()
                .microchipNumber(null)
                .microchipCompany(null)
                .microchipImplantDate(null)
                .microchipImplantLocation(null)
                .distinctiveMarkings(List.of())
                .collarColor(null)
                .collarSize(null)
                .idTagNumber(null)
                .hasGpsTracker(false)
                .tattooLocation(null)
                .tattooDescription(null)
                .tattooDate(null)
                .build();
        }
        
        return Pet.PhysicalIdentification.builder()
            .microchipNumber(identificationRequest.getMicrochipNumber())
            .microchipCompany(identificationRequest.getMicrochipCompany())
            .microchipImplantDate(identificationRequest.getMicrochipImplantDate())
            .microchipImplantLocation(identificationRequest.getMicrochipImplantLocation())
            .distinctiveMarkings(identificationRequest.getDistinctiveMarkings())
            .collarColor(identificationRequest.getCollarColor())
            .collarSize(identificationRequest.getCollarSize())
            .idTagNumber(identificationRequest.getIdTagNumber())
            .hasGpsTracker(identificationRequest.getHasGpsTracker())
            .tattooLocation(identificationRequest.getTattooLocation())
            .tattooDescription(identificationRequest.getTattooDescription())
            .tattooDate(identificationRequest.getTattooDate())
            .build();
    }
    
    // Statistics DTO
    @lombok.Data
    @lombok.Builder
    @lombok.NoArgsConstructor
    @lombok.AllArgsConstructor
    public static class VerificationStats {
        private Long pending;
        private Long inProgress;
        private Long verified;
        private Long rejected;
        private Long total;
    }
}

