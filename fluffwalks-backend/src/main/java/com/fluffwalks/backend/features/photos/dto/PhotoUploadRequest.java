package com.fluffwalks.backend.features.photos.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for photo upload requests
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PhotoUploadRequest {
    
    /**
     * Base64 encoded image data
     */
    private String imageData;
    
    /**
     * Original filename
     */
    private String filename;
    
    /**
     * MIME type of the image
     */
    private String mimeType;
    
    /**
     * File size in bytes
     */
    private Long fileSize;
    
    /**
     * Whether this should be the primary photo
     */
    private Boolean isPrimary = false;
    
    /**
     * Display order for the photo
     */
    private Integer displayOrder;
    
    /**
     * Additional metadata as JSON string
     */
    private String metadata;
}
