package com.fluffwalks.backend.features.photos.dto;

import com.fluffwalks.backend.features.photos.entity.Photo;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for photo responses
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PhotoResponse {
    
    private Long id;
    private String cloudinaryPublicId;
    private String cloudinaryUrl;
    private String cloudinarySecureUrl;
    private String thumbnailUrl;
    private String optimizedUrl;
    private String originalFilename;
    private Long fileSizeBytes;
    private String fileSizeHumanReadable;
    private Integer width;
    private Integer height;
    private String dimensionsString;
    private String format;
    private String mimeType;
    private Boolean isPrimary;
    private Integer displayOrder;
    private Photo.UploadStatus uploadStatus;
    private String uploadErrorMessage;
    private String metadata;
    private Long petId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    /**
     * Convert Photo entity to PhotoResponse DTO
     */
    public static PhotoResponse fromEntity(Photo photo) {
        return PhotoResponse.builder()
                .id(photo.getId())
                .cloudinaryPublicId(photo.getCloudinaryPublicId())
                .cloudinaryUrl(photo.getCloudinaryUrl())
                .cloudinarySecureUrl(photo.getCloudinarySecureUrl())
                .thumbnailUrl(photo.getThumbnailUrl())
                .optimizedUrl(photo.getOptimizedUrl())
                .originalFilename(photo.getOriginalFilename())
                .fileSizeBytes(photo.getFileSizeBytes())
                .fileSizeHumanReadable(photo.getFileSizeHumanReadable())
                .width(photo.getWidth())
                .height(photo.getHeight())
                .dimensionsString(photo.getDimensionsString())
                .format(photo.getFormat())
                .mimeType(photo.getMimeType())
                .isPrimary(photo.getIsPrimary())
                .displayOrder(photo.getDisplayOrder())
                .uploadStatus(photo.getUploadStatus())
                .uploadErrorMessage(photo.getUploadErrorMessage())
                .metadata(photo.getMetadata())
                .petId(photo.getPet() != null ? photo.getPet().getId() : null)
                .createdAt(photo.getCreatedAt())
                .updatedAt(photo.getUpdatedAt())
                .build();
    }
}
