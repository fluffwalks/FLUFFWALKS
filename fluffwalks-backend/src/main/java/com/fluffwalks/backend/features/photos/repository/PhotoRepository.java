package com.fluffwalks.backend.features.photos.repository;

import com.fluffwalks.backend.features.photos.entity.Photo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository for Photo entity operations
 */
@Repository
public interface PhotoRepository extends JpaRepository<Photo, Long> {
    
    /**
     * Find all photos for a specific pet
     */
    List<Photo> findByPetIdOrderByDisplayOrderAscCreatedAtAsc(Long petId);
    
    /**
     * Find the primary photo for a pet
     */
    Optional<Photo> findByPetIdAndIsPrimaryTrue(Long petId);
    
    /**
     * Find photos by upload status
     */
    List<Photo> findByUploadStatus(Photo.UploadStatus status);
    
    /**
     * Find photos by pet ID and upload status
     */
    List<Photo> findByPetIdAndUploadStatus(Long petId, Photo.UploadStatus status);
    
    /**
     * Check if a pet has any photos
     */
    boolean existsByPetId(Long petId);
    
    /**
     * Count photos for a pet
     */
    long countByPetId(Long petId);
    
    /**
     * Find photos by Cloudinary public ID
     */
    Optional<Photo> findByCloudinaryPublicId(String cloudinaryPublicId);
    
    /**
     * Find photos that failed to upload
     */
    List<Photo> findByUploadStatusAndUploadErrorMessageIsNotNull(Photo.UploadStatus status);
    
    /**
     * Update display order for a photo
     */
    @Modifying
    @Query("UPDATE Photo p SET p.displayOrder = :displayOrder WHERE p.id = :photoId")
    void updateDisplayOrder(@Param("photoId") Long photoId, @Param("displayOrder") Integer displayOrder);
    
    /**
     * Set all photos for a pet as non-primary
     */
    @Modifying
    @Query("UPDATE Photo p SET p.isPrimary = false WHERE p.pet.id = :petId")
    void clearPrimaryPhotos(@Param("petId") Long petId);
    
    /**
     * Set a specific photo as primary
     */
    @Modifying
    @Query("UPDATE Photo p SET p.isPrimary = true WHERE p.id = :photoId")
    void setAsPrimary(@Param("photoId") Long photoId);
    
    /**
     * Get the next display order for a pet
     */
    @Query("SELECT COALESCE(MAX(p.displayOrder), 0) + 1 FROM Photo p WHERE p.pet.id = :petId")
    Integer getNextDisplayOrder(@Param("petId") Long petId);
    
    /**
     * Find photos by pet ID with pagination
     */
    @Query("SELECT p FROM Photo p WHERE p.pet.id = :petId ORDER BY p.displayOrder ASC, p.createdAt ASC")
    List<Photo> findByPetIdWithPagination(@Param("petId") Long petId);
}
