package com.fluffwalks.backend.features.pets.repository;

import com.fluffwalks.backend.features.pets.entity.Pet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PetRepository extends JpaRepository<Pet, Long> {
    
    // Find pets by owner
    List<Pet> findByOwnerIdAndIsActiveTrue(Long ownerId);
    
    // Find pets by owner with pagination
    List<Pet> findByOwnerIdAndIsActiveTrueOrderByCreatedAtDesc(Long ownerId);
    
    // Find pets by verification status
    @Query(value = "SELECT * FROM pets WHERE verification->>'verificationStatus' = :status", nativeQuery = true)
    List<Pet> findByVerificationStatus(@Param("status") String status);
    
    // Find pets with expired vaccinations
    @Query(value = "SELECT * FROM pets WHERE health_info->'vaccinations' @> '[{\"expiryDate\": \"' || :expiredDate || '\"}]'", nativeQuery = true)
    List<Pet> findPetsWithExpiredVaccinations(@Param("expiredDate") LocalDateTime expiredDate);
    
    // Find pets by microchip company
    @Query(value = "SELECT * FROM pets WHERE physical_identification->'microchip'->>'company' = :company", nativeQuery = true)
    List<Pet> findByMicrochipCompany(@Param("company") String company);
    
    // Find pets with specific allergies
    @Query(value = "SELECT * FROM pets WHERE health_info->'allergies' @> :allergy", nativeQuery = true)
    List<Pet> findByAllergy(@Param("allergy") String allergy);
    
    // Find pets by energy level
    @Query(value = "SELECT * FROM pets WHERE (preferences->'walking'->>'energyLevel')::int > :minEnergyLevel", nativeQuery = true)
    List<Pet> findByMinEnergyLevel(@Param("minEnergyLevel") Integer minEnergyLevel);
    
    // Find pets by size and energy level
    @Query(value = "SELECT * FROM pets WHERE size = :size AND (preferences->'walking'->>'energyLevel')::int BETWEEN :minEnergy AND :maxEnergy", nativeQuery = true)
    List<Pet> findBySizeAndEnergyLevelRange(
        @Param("size") String size, 
        @Param("minEnergy") Integer minEnergy, 
        @Param("maxEnergy") Integer maxEnergy
    );
    
    // Find pets needing verification
    @Query(value = "SELECT * FROM pets WHERE verification->>'verificationStatus' IN ('PENDING', 'IN_PROGRESS')", nativeQuery = true)
    List<Pet> findPetsNeedingVerification();
    
    // Find pets by breed (case insensitive)
    List<Pet> findByBreedIgnoreCaseContainingAndIsActiveTrue(String breed);
    
    // Find pets by age range
    List<Pet> findByAgeInMonthsBetweenAndIsActiveTrue(Integer minAge, Integer maxAge);
    
    // Find pets by size
    List<Pet> findBySizeAndIsActiveTrue(Pet.PetSize size);
    
    // Find pets by gender
    List<Pet> findByGenderAndIsActiveTrue(Pet.PetGender gender);
    
    // Find pets with specific walking preferences
    @Query(value = "SELECT * FROM pets WHERE preferences->'walking'->>'pace' = :pace", nativeQuery = true)
    List<Pet> findByWalkingPace(@Param("pace") String pace);
    
    // Find pets with specific social behavior
    @Query(value = "SELECT * FROM pets WHERE preferences->'walking'->>'socialBehavior' = :behavior", nativeQuery = true)
    List<Pet> findBySocialBehavior(@Param("behavior") String behavior);
    
    // Find pets with specific terrain preferences
    @Query(value = "SELECT * FROM pets WHERE preferences->'walking'->'preferredTerrain' @> :terrain", nativeQuery = true)
    List<Pet> findByPreferredTerrain(@Param("terrain") String terrain);
    
    // Find pets with specific weather preferences
    @Query(value = "SELECT * FROM pets WHERE preferences->'walking'->'weatherPreferences' @> :weather", nativeQuery = true)
    List<Pet> findByWeatherPreference(@Param("weather") String weather);
    
    // Find pets with special needs
    @Query(value = "SELECT * FROM pets WHERE preferences->'walking'->'specialNeeds' @> :need", nativeQuery = true)
    List<Pet> findBySpecialNeed(@Param("need") String need);
    
    // Find pets by verification date range
    @Query(value = "SELECT * FROM pets WHERE verification->>'verificationDate' IS NOT NULL AND verification->>'verificationDate' BETWEEN :startDate AND :endDate", nativeQuery = true)
    List<Pet> findByVerificationDateRange(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
    
    // Find pets with next verification due
    @Query(value = "SELECT * FROM pets WHERE verification->>'nextVerificationDate' IS NOT NULL AND verification->>'nextVerificationDate' <= :dueDate", nativeQuery = true)
    List<Pet> findPetsWithVerificationDue(@Param("dueDate") LocalDateTime dueDate);
    
    // Count pets by verification status
    @Query(value = "SELECT COUNT(*) FROM pets WHERE verification->>'verificationStatus' = :status", nativeQuery = true)
    Long countByVerificationStatus(@Param("status") String status);
    
    // Count pets by owner
    Long countByOwnerIdAndIsActiveTrue(Long ownerId);
    
    // Find pets with photos
    @Query(value = "SELECT * FROM pets WHERE photos IS NOT NULL AND jsonb_array_length(photos) > 0", nativeQuery = true)
    List<Pet> findPetsWithPhotos();
    
    // Find pets without photos
    @Query(value = "SELECT * FROM pets WHERE photos IS NULL OR jsonb_array_length(photos) = 0", nativeQuery = true)
    List<Pet> findPetsWithoutPhotos();
}

