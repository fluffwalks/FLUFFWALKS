package com.fluffwalks.backend.features.photos.controller;

import com.fluffwalks.backend.features.photos.dto.PhotoResponse;
import com.fluffwalks.backend.features.photos.dto.PhotoUploadRequest;
import com.fluffwalks.backend.features.photos.service.PhotoService;
import com.fluffwalks.backend.security.jwt.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.util.List;

/**
 * REST controller for photo management
 */
@Slf4j
@RestController
@RequestMapping("/photos")
@RequiredArgsConstructor
public class PhotoController {
    
    private final PhotoService photoService;
    private final JwtService jwtService;
    
    /**
     * Upload a new photo for a pet
     */
    @PostMapping("/upload/{petId}")
    public ResponseEntity<PhotoResponse> uploadPhoto(
            @PathVariable Long petId,
            @RequestBody PhotoUploadRequest request,
            HttpServletRequest httpRequest) {
        
        try {
            Long userId = getCurrentUserId(httpRequest);
            PhotoResponse response = photoService.uploadPhoto(request, petId, userId);
            
            log.info("✅ Photo uploaded successfully for pet {} by user {}", petId, userId);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
            
        } catch (IOException e) {
            log.error("❌ Failed to upload photo: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        } catch (Exception e) {
            log.error("❌ Error uploading photo: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Get all photos for a pet
     */
    @GetMapping("/pet/{petId}")
    public ResponseEntity<List<PhotoResponse>> getPetPhotos(
            @PathVariable Long petId,
            HttpServletRequest httpRequest) {
        
        try {
            Long userId = getCurrentUserId(httpRequest);
            List<PhotoResponse> photos = photoService.getPetPhotos(petId, userId);
            
            log.info("📸 Retrieved {} photos for pet {} by user {}", photos.size(), petId, userId);
            return ResponseEntity.ok(photos);
            
        } catch (Exception e) {
            log.error("❌ Error retrieving photos: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Get a specific photo
     */
    @GetMapping("/{photoId}")
    public ResponseEntity<PhotoResponse> getPhoto(
            @PathVariable Long photoId,
            HttpServletRequest httpRequest) {
        
        try {
            Long userId = getCurrentUserId(httpRequest);
            PhotoResponse photo = photoService.getPhoto(photoId, userId);
            
            return ResponseEntity.ok(photo);
            
        } catch (Exception e) {
            log.error("❌ Error retrieving photo: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Delete a photo
     */
    @DeleteMapping("/{photoId}")
    public ResponseEntity<Void> deletePhoto(
            @PathVariable Long photoId,
            HttpServletRequest httpRequest) {
        
        try {
            Long userId = getCurrentUserId(httpRequest);
            photoService.deletePhoto(photoId, userId);
            
            log.info("🗑️ Photo {} deleted by user {}", photoId, userId);
            return ResponseEntity.noContent().build();
            
        } catch (Exception e) {
            log.error("❌ Error deleting photo: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Set a photo as primary
     */
    @PutMapping("/{photoId}/primary")
    public ResponseEntity<PhotoResponse> setPrimaryPhoto(
            @PathVariable Long photoId,
            HttpServletRequest httpRequest) {
        
        try {
            Long userId = getCurrentUserId(httpRequest);
            PhotoResponse response = photoService.setPrimaryPhoto(photoId, userId);
            
            log.info("⭐ Photo {} set as primary by user {}", photoId, userId);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("❌ Error setting primary photo: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Reorder photos for a pet
     */
    @PutMapping("/pet/{petId}/reorder")
    public ResponseEntity<Void> reorderPhotos(
            @PathVariable Long petId,
            @RequestBody List<Long> photoIds,
            HttpServletRequest httpRequest) {
        
        try {
            Long userId = getCurrentUserId(httpRequest);
            photoService.reorderPhotos(petId, photoIds, userId);
            
            log.info("🔄 Photos reordered for pet {} by user {}: {} photos", petId, userId, photoIds.size());
            return ResponseEntity.ok().build();
            
        } catch (Exception e) {
            log.error("❌ Error reordering photos: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Get primary photo for a pet
     */
    @GetMapping("/pet/{petId}/primary")
    public ResponseEntity<PhotoResponse> getPrimaryPhoto(
            @PathVariable Long petId,
            HttpServletRequest httpRequest) {
        
        try {
            Long userId = getCurrentUserId(httpRequest);
            PhotoResponse photo = photoService.getPrimaryPhoto(petId, userId);
            
            if (photo != null) {
                return ResponseEntity.ok(photo);
            } else {
                return ResponseEntity.notFound().build();
            }
            
        } catch (Exception e) {
            log.error("❌ Error retrieving primary photo: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Check Cloudinary status
     */
    @GetMapping("/cloudinary/status")
    public ResponseEntity<String> getCloudinaryStatus() {
        try {
            String status = photoService.getCloudinaryStatus();
            return ResponseEntity.ok(status);
        } catch (Exception e) {
            log.error("❌ Error getting Cloudinary status: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body("Error getting status");
        }
    }
    
    /**
     * Extract user ID from JWT token
     */
    private Long getCurrentUserId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new RuntimeException("Missing or invalid Authorization header");
        }
        
        String token = authHeader.substring(7);
        return jwtService.extractUserId(token);
    }
}
