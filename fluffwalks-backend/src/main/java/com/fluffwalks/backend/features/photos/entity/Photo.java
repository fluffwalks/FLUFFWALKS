package com.fluffwalks.backend.features.photos.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fluffwalks.backend.features.pets.entity.Pet;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/**
 * Entity representing a photo stored in Cloudinary
 * Contains metadata about the photo, not the actual file
 */
@Entity
@Table(name = "photos")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Photo {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "cloudinary_public_id", nullable = false, unique = true)
    private String cloudinaryPublicId;
    
    @Column(name = "cloudinary_url", nullable = false)
    private String cloudinaryUrl;
    
    @Column(name = "cloudinary_secure_url", nullable = false)
    private String cloudinarySecureUrl;
    
    @Column(name = "thumbnail_url")
    private String thumbnailUrl;
    
    @Column(name = "optimized_url")
    private String optimizedUrl;
    
    @Column(name = "original_filename")
    private String originalFilename;
    
    @Column(name = "file_size_bytes")
    private Long fileSizeBytes;
    
    @Column(name = "width")
    private Integer width;
    
    @Column(name = "height")
    private Integer height;
    
    @Column(name = "format")
    private String format;
    
    @Column(name = "mime_type")
    private String mimeType;
    
    @Column(name = "is_primary", nullable = false)
    private Boolean isPrimary = false;
    
    @Column(name = "display_order")
    private Integer displayOrder;
    
    @Column(name = "upload_status", nullable = false)
    @Enumerated(EnumType.STRING)
    private UploadStatus uploadStatus = UploadStatus.PENDING;
    
    @Column(name = "upload_error_message")
    private String uploadErrorMessage;
    
    @Column(name = "metadata", columnDefinition = "jsonb")
    private String metadata; // JSON string for additional metadata
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pet_id", nullable = false)
    @JsonIgnore
    private Pet pet;
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
    
    /**
     * Upload status enum
     */
    public enum UploadStatus {
        PENDING,    // Upload started but not completed
        SUCCESS,    // Upload completed successfully
        FAILED,     // Upload failed
        PROCESSING  // Being processed (resize, optimization, etc.)
    }
    
    /**
     * Check if this photo is the primary photo for the pet
     */
    public boolean isPrimaryPhoto() {
        return Boolean.TRUE.equals(isPrimary);
    }
    
    /**
     * Get display order, defaulting to 0 if null
     */
    public int getDisplayOrderValue() {
        return displayOrder != null ? displayOrder : 0;
    }
    
    /**
     * Get file size in human readable format
     */
    public String getFileSizeHumanReadable() {
        if (fileSizeBytes == null) return "Unknown";
        
        long bytes = fileSizeBytes;
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return String.format("%.1f KB", bytes / 1024.0);
        if (bytes < 1024 * 1024 * 1024) return String.format("%.1f MB", bytes / (1024.0 * 1024.0));
        return String.format("%.1f GB", bytes / (1024.0 * 1024.0 * 1024.0));
    }
    
    /**
     * Get dimensions as a string
     */
    public String getDimensionsString() {
        if (width != null && height != null) {
            return width + " × " + height;
        }
        return "Unknown";
    }
}
