package com.fluffwalks.backend.features.photos.service;

import com.fluffwalks.backend.features.pets.entity.Pet;
import com.fluffwalks.backend.features.pets.repository.PetRepository;
import com.fluffwalks.backend.features.photos.dto.PhotoResponse;
import com.fluffwalks.backend.features.photos.dto.PhotoUploadRequest;
import com.fluffwalks.backend.features.photos.entity.Photo;
import com.fluffwalks.backend.features.photos.repository.PhotoRepository;
import com.fluffwalks.backend.shared.exception.ResourceNotFoundException;
import com.fluffwalks.backend.shared.exception.UnauthorizedException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for managing pet photos
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PhotoService {
    
    private final PhotoRepository photoRepository;
    private final PetRepository petRepository;
    private final CloudinaryService cloudinaryService;
    
    /**
     * Upload a new photo for a pet
     */
    @Transactional
    public PhotoResponse uploadPhoto(PhotoUploadRequest request, Long petId, Long userId) throws IOException {
        // Verify pet exists and belongs to user
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new ResourceNotFoundException("Pet not found with id: " + petId));
        
        if (!pet.getOwner().getId().equals(userId)) {
            throw new UnauthorizedException("You can only upload photos for your own pets");
        }
        
        // Set display order if not provided
        if (request.getDisplayOrder() == null) {
            request.setDisplayOrder(photoRepository.getNextDisplayOrder(petId));
        }
        
        // Handle primary photo logic
        if (Boolean.TRUE.equals(request.getIsPrimary())) {
            photoRepository.clearPrimaryPhotos(petId);
        }
        
        // Upload to Cloudinary
        Photo photo = cloudinaryService.uploadPhoto(request, petId);
        photo.setPet(pet);
        
        // Save to database
        Photo savedPhoto = photoRepository.save(photo);
        
        log.info("✅ Photo uploaded successfully for pet {}: {}", petId, savedPhoto.getId());
        return PhotoResponse.fromEntity(savedPhoto);
    }
    
    /**
     * Get all photos for a pet
     */
    public List<PhotoResponse> getPetPhotos(Long petId, Long userId) {
        // Verify pet exists and belongs to user
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new ResourceNotFoundException("Pet not found with id: " + petId));
        
        if (!pet.getOwner().getId().equals(userId)) {
            throw new UnauthorizedException("You can only view photos for your own pets");
        }
        
        List<Photo> photos = photoRepository.findByPetIdOrderByDisplayOrderAscCreatedAtAsc(petId);
        return photos.stream()
                .map(PhotoResponse::fromEntity)
                .collect(Collectors.toList());
    }
    
    /**
     * Get a specific photo
     */
    public PhotoResponse getPhoto(Long photoId, Long userId) {
        Photo photo = photoRepository.findById(photoId)
                .orElseThrow(() -> new ResourceNotFoundException("Photo not found with id: " + photoId));
        
        if (!photo.getPet().getOwner().getId().equals(userId)) {
            throw new UnauthorizedException("You can only view photos for your own pets");
        }
        
        return PhotoResponse.fromEntity(photo);
    }
    
    /**
     * Delete a photo
     */
    @Transactional
    public void deletePhoto(Long photoId, Long userId) {
        Photo photo = photoRepository.findById(photoId)
                .orElseThrow(() -> new ResourceNotFoundException("Photo not found with id: " + photoId));
        
        if (!photo.getPet().getOwner().getId().equals(userId)) {
            throw new UnauthorizedException("You can only delete photos for your own pets");
        }
        
        // Delete from Cloudinary
        boolean cloudinaryDeleted = cloudinaryService.deletePhoto(photo.getCloudinaryPublicId());
        if (!cloudinaryDeleted) {
            log.warn("⚠️ Failed to delete photo from Cloudinary: {}", photo.getCloudinaryPublicId());
        }
        
        // Delete from database
        photoRepository.delete(photo);
        
        log.info("✅ Photo deleted: {}", photoId);
    }
    
    /**
     * Set a photo as primary
     */
    @Transactional
    public PhotoResponse setPrimaryPhoto(Long photoId, Long userId) {
        Photo photo = photoRepository.findById(photoId)
                .orElseThrow(() -> new ResourceNotFoundException("Photo not found with id: " + photoId));
        
        if (!photo.getPet().getOwner().getId().equals(userId)) {
            throw new UnauthorizedException("You can only modify photos for your own pets");
        }
        
        // Clear existing primary photos
        photoRepository.clearPrimaryPhotos(photo.getPet().getId());
        
        // Set this photo as primary
        photoRepository.setAsPrimary(photoId);
        photo.setIsPrimary(true);
        
        log.info("✅ Photo {} set as primary for pet {}", photoId, photo.getPet().getId());
        return PhotoResponse.fromEntity(photo);
    }
    
    /**
     * Reorder photos
     */
    @Transactional
    public void reorderPhotos(Long petId, List<Long> photoIds, Long userId) {
        // Verify pet exists and belongs to user
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new ResourceNotFoundException("Pet not found with id: " + petId));
        
        if (!pet.getOwner().getId().equals(userId)) {
            throw new UnauthorizedException("You can only reorder photos for your own pets");
        }
        
        // Update display order for each photo
        for (int i = 0; i < photoIds.size(); i++) {
            photoRepository.updateDisplayOrder(photoIds.get(i), i + 1);
        }
        
        log.info("✅ Photos reordered for pet {}: {} photos", petId, photoIds.size());
    }
    
    /**
     * Get primary photo for a pet
     */
    public PhotoResponse getPrimaryPhoto(Long petId, Long userId) {
        // Verify pet exists and belongs to user
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new ResourceNotFoundException("Pet not found with id: " + petId));
        
        if (!pet.getOwner().getId().equals(userId)) {
            throw new UnauthorizedException("You can only view photos for your own pets");
        }
        
        Photo primaryPhoto = photoRepository.findByPetIdAndIsPrimaryTrue(petId)
                .orElse(null);
        
        return primaryPhoto != null ? PhotoResponse.fromEntity(primaryPhoto) : null;
    }
    
    /**
     * Check if Cloudinary is available
     */
    public boolean isCloudinaryAvailable() {
        return cloudinaryService.isAvailable();
    }
    
    /**
     * Get Cloudinary configuration status
     */
    public String getCloudinaryStatus() {
        return cloudinaryService.getConfigurationStatus();
    }
}
