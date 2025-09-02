package com.fluffwalks.backend.features.photos.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.fluffwalks.backend.config.EnvironmentConfig;
import com.fluffwalks.backend.features.photos.dto.PhotoUploadRequest;
import com.fluffwalks.backend.features.photos.entity.Photo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

/**
 * Service for handling Cloudinary operations
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CloudinaryService {
    
    private final EnvironmentConfig environmentConfig;
    private Cloudinary cloudinary;
    
    /**
     * Initialize Cloudinary client
     */
    private Cloudinary getCloudinaryClient() {
        if (cloudinary == null) {
            Map<String, String> config = new HashMap<>();
            config.put("cloud_name", environmentConfig.getActualEnvValues().getCloudName());
            config.put("api_key", environmentConfig.getActualEnvValues().getApiKey());
            config.put("api_secret", environmentConfig.getActualEnvValues().getApiSecret());
            
            cloudinary = new Cloudinary(config);
            log.info("✅ Cloudinary client initialized for cloud: {}", config.get("cloud_name"));
        }
        return cloudinary;
    }
    
    /**
     * Upload photo to Cloudinary
     */
    public Photo uploadPhoto(PhotoUploadRequest request, Long petId) throws IOException {
        if (!environmentConfig.isCloudinaryConfigured()) {
            throw new IllegalStateException("Cloudinary is not properly configured");
        }
        
        Cloudinary client = getCloudinaryClient();
        
        try {
            // Decode base64 image data
            byte[] imageBytes = Base64.getDecoder().decode(request.getImageData());
            
            // Prepare upload options
            Map<String, Object> uploadOptions = new HashMap<>();
            uploadOptions.put("public_id", generatePublicId(petId, request.getFilename()));
            uploadOptions.put("folder", environmentConfig.getActualEnvValues().getFolder());
            uploadOptions.put("resource_type", "image");
            uploadOptions.put("transformation", "f_auto,q_auto"); // Auto format and quality
            
            // Upload to Cloudinary
            log.info("📤 Uploading photo for pet {} to Cloudinary", petId);
            Map<String, Object> result = client.uploader().upload(imageBytes, uploadOptions);
            
            // Create Photo entity
            Photo photo = Photo.builder()
                    .cloudinaryPublicId((String) result.get("public_id"))
                    .cloudinaryUrl((String) result.get("url"))
                    .cloudinarySecureUrl((String) result.get("secure_url"))
                    .originalFilename(request.getFilename())
                    .fileSizeBytes(request.getFileSize())
                    .width((Integer) result.get("width"))
                    .height((Integer) result.get("height"))
                    .format((String) result.get("format"))
                    .mimeType(request.getMimeType())
                    .isPrimary(request.getIsPrimary())
                    .displayOrder(request.getDisplayOrder())
                    .uploadStatus(Photo.UploadStatus.SUCCESS)
                    .metadata(request.getMetadata())
                    .build();
            
            // Generate thumbnail and optimized URLs
            photo.setThumbnailUrl(generateThumbnailUrl(photo.getCloudinaryPublicId()));
            photo.setOptimizedUrl(generateOptimizedUrl(photo.getCloudinaryPublicId()));
            
            log.info("✅ Photo uploaded successfully to Cloudinary: {}", photo.getCloudinaryPublicId());
            return photo;
            
        } catch (Exception e) {
            log.error("❌ Failed to upload photo to Cloudinary: {}", e.getMessage(), e);
            throw new IOException("Failed to upload photo to Cloudinary: " + e.getMessage(), e);
        }
    }
    
    /**
     * Delete photo from Cloudinary
     */
    public boolean deletePhoto(String cloudinaryPublicId) {
        if (!environmentConfig.isCloudinaryConfigured()) {
            log.warn("⚠️ Cloudinary not configured, skipping deletion");
            return false;
        }
        
        try {
            Cloudinary client = getCloudinaryClient();
            Map<String, Object> result = client.uploader().destroy(cloudinaryPublicId, ObjectUtils.emptyMap());
            
            String deletionResult = (String) result.get("result");
            boolean success = "ok".equals(deletionResult);
            
            if (success) {
                log.info("✅ Photo deleted from Cloudinary: {}", cloudinaryPublicId);
            } else {
                log.warn("⚠️ Photo deletion result from Cloudinary: {}", deletionResult);
            }
            
            return success;
            
        } catch (Exception e) {
            log.error("❌ Failed to delete photo from Cloudinary: {}", e.getMessage(), e);
            return false;
        }
    }
    
    /**
     * Generate thumbnail URL
     */
    private String generateThumbnailUrl(String publicId) {
        return String.format("https://res.cloudinary.com/%s/image/upload/c_thumb,w_200,h_200,g_face/%s",
                environmentConfig.getActualEnvValues().getCloudName(),
                publicId);
    }
    
    /**
     * Generate optimized URL
     */
    private String generateOptimizedUrl(String publicId) {
        return String.format("https://res.cloudinary.com/%s/image/upload/f_auto,q_auto,w_800,c_scale/%s",
                environmentConfig.getActualEnvValues().getCloudName(),
                publicId);
    }
    
    /**
     * Generate unique public ID for Cloudinary
     */
    private String generatePublicId(Long petId, String filename) {
        String timestamp = String.valueOf(System.currentTimeMillis());
        String baseName = filename.replaceAll("[^a-zA-Z0-9]", "_");
        return String.format("pet_%d_%s_%s", petId, baseName, timestamp);
    }
    
    /**
     * Check if Cloudinary is available
     */
    public boolean isAvailable() {
        return environmentConfig.isCloudinaryConfigured();
    }
    
    /**
     * Get Cloudinary configuration status
     */
    public String getConfigurationStatus() {
        return environmentConfig.getConfigStatus().toString();
    }
}
