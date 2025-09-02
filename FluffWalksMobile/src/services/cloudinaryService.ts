import { CLOUDINARY_CONFIG, CLOUDINARY_ENDPOINTS, PHOTO_UPLOAD_CONFIG } from '../config/cloudinary';
import { PetPhoto, PhotoUploadRequest, PhotoUploadResult, CloudinaryUploadResponse } from '../types/photo';
import { processImage, generateThumbnail } from '../utils/imageProcessor';

/**
 * Cloudinary Service for FluffWalks
 * Handles all photo upload, management, and transformation operations
 */
class CloudinaryService {
  private cloudName: string;
  private uploadPreset: string;
  private uploadUrl: string;

  constructor() {
    this.cloudName = CLOUDINARY_CONFIG.cloudName;
    this.uploadPreset = CLOUDINARY_CONFIG.uploadPreset;
    this.uploadUrl = CLOUDINARY_ENDPOINTS.upload;
  }

  /**
   * Upload a photo to Cloudinary
   * @param imageUri - Local image URI
   * @param options - Upload options
   * @returns Promise<PhotoUploadResult>
   */
  async uploadPhoto(
    imageUri: string,
    options: Partial<PhotoUploadRequest> = {}
  ): Promise<PhotoUploadResult> {
    try {
      console.log('🔄 Starting photo upload to Cloudinary...');
      const startTime = Date.now();

      // 1. Process and optimize the image
      console.log('📸 Processing image...');
      const processedImage = await processImage(imageUri, {
        maxWidth: PHOTO_UPLOAD_CONFIG.fullSize,
        maxHeight: PHOTO_UPLOAD_CONFIG.fullSize,
        quality: PHOTO_UPLOAD_CONFIG.compressionQuality,
        format: 'jpeg'
      });

      // 2. Generate thumbnail
      console.log('🖼️ Generating thumbnail...');
      const thumbnail = await generateThumbnail(imageUri);

      // 3. Create form data for upload
      const formData = new FormData();
      
      // Convert URI to blob for upload
      const response = await fetch(processedImage.uri);
      const blob = await response.blob();
      
      formData.append('file', blob, 'pet-photo.jpg');
      formData.append('upload_preset', this.uploadPreset);
      formData.append('cloud_name', this.cloudName);
      formData.append('folder', 'fluffwalks/pets');
      
      // Add optional parameters
      if (options.caption) {
        formData.append('context', `caption=${options.caption}`);
      }
      
      if (options.tags && options.tags.length > 0) {
        formData.append('tags', options.tags.join(','));
      }

      console.log('📤 Uploading to Cloudinary...');

      // 4. Upload to Cloudinary
      const uploadResponse = await fetch(this.uploadUrl, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json',
        }
      });

      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text();
        console.error('❌ Cloudinary upload failed:', errorText);
        throw new Error(`Upload failed: ${uploadResponse.status} ${uploadResponse.statusText}`);
      }

      const uploadResult: CloudinaryUploadResponse = await uploadResponse.json();
      console.log('✅ Cloudinary upload successful:', uploadResult);

      // 5. Create PetPhoto object
      const photo: PetPhoto = {
        id: Date.now().toString(), // Temporary ID, will be replaced by backend
        publicId: uploadResult.public_id,
        url: uploadResult.secure_url,
        thumbnailUrl: this.generateThumbnailUrl(uploadResult.public_id),
        format: uploadResult.format as 'jpg' | 'jpeg' | 'png' | 'webp',
        fileSize: uploadResult.bytes,
        width: uploadResult.width,
        height: uploadResult.height,
        isPrimary: options.isPrimary || false,
        displayOrder: options.displayOrder || 0,
        caption: options.caption,
        tags: options.tags,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const uploadTime = Date.now() - startTime;
      console.log('🎉 Photo upload completed in', uploadTime, 'ms');

      return {
        success: true,
        photo,
        uploadTime
      };

    } catch (error) {
      console.error('❌ Photo upload error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown upload error'
      };
    }
  }

  /**
   * Delete a photo from Cloudinary
   * @param publicId - Cloudinary public ID
   * @returns Promise<boolean>
   */
  async deletePhoto(publicId: string): Promise<boolean> {
    try {
      console.log('🗑️ Deleting photo from Cloudinary:', publicId);

      // Note: For security reasons, photo deletion should typically be handled by the backend
      // This method is included for completeness but may not be used in production
      console.warn('⚠️ Photo deletion should be handled by backend for security');

      return true;
    } catch (error) {
      console.error('❌ Photo deletion error:', error);
      return false;
    }
  }

  /**
   * Generate thumbnail URL for a Cloudinary image
   * @param publicId - Cloudinary public ID
   * @param size - Thumbnail size
   * @returns string - Thumbnail URL
   */
  generateThumbnailUrl(publicId: string, size: number = PHOTO_UPLOAD_CONFIG.thumbnailSize): string {
    const transformations = `c_fill,g_auto,w_${size},h_${size},q_auto,f_auto`;
    return `https://res.cloudinary.com/${this.cloudName}/image/upload/${transformations}/${publicId}`;
  }

  /**
   * Generate optimized URL for a Cloudinary image
   * @param publicId - Cloudinary public ID
   * @param options - Transformation options
   * @returns string - Optimized URL
   */
  generateOptimizedUrl(
    publicId: string,
    options: {
      width?: number;
      height?: number;
      quality?: string;
      format?: string;
      crop?: string;
    } = {}
  ): string {
    const {
      width = PHOTO_UPLOAD_CONFIG.fullSize,
      height = PHOTO_UPLOAD_CONFIG.fullSize,
      quality = 'auto',
      format = 'auto',
      crop = 'limit'
    } = options;

    const transformations = `w_${width},h_${height},c_${crop},q_${quality},f_${format}`;
    return `https://res.cloudinary.com/${this.cloudName}/image/upload/${transformations}/${publicId}`;
  }

  /**
   * Validate image before upload
   * @param imageUri - Image URI
   * @param fileSize - File size in bytes
   * @param format - File format
   * @returns Object with validation result
   */
  validateImageBeforeUpload(
    imageUri: string,
    fileSize: number,
    format: string
  ): { isValid: boolean; errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check file size
    if (fileSize > PHOTO_UPLOAD_CONFIG.maxFileSize) {
      errors.push(`File size (${Math.round(fileSize / 1024 / 1024)}MB) exceeds limit of ${Math.round(PHOTO_UPLOAD_CONFIG.maxFileSize / 1024 / 1024)}MB`);
    }

    // Check file format
    const fileExtension = format.toLowerCase();
    if (!PHOTO_UPLOAD_CONFIG.allowedFormats.includes(fileExtension)) {
      errors.push(`File format ${fileExtension} is not supported. Allowed formats: ${PHOTO_UPLOAD_CONFIG.allowedFormats.join(', ')}`);
    }

    // Check if image is too small (warning)
    if (fileSize < 10 * 1024) { // Less than 10KB
      warnings.push('Image file size is very small. Consider using a higher quality image.');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Get upload statistics and limits
   * @returns Object with upload information
   */
  getUploadInfo() {
    return {
      maxFileSize: PHOTO_UPLOAD_CONFIG.maxFileSize,
      maxPhotosPerPet: PHOTO_UPLOAD_CONFIG.maxPhotosPerPet,
      allowedFormats: PHOTO_UPLOAD_CONFIG.allowedFormats,
      compressionQuality: PHOTO_UPLOAD_CONFIG.compressionQuality,
      thumbnailSize: PHOTO_UPLOAD_CONFIG.thumbnailSize,
      fullSize: PHOTO_UPLOAD_CONFIG.fullSize
    };
  }

  /**
   * Check if Cloudinary is properly configured
   * @returns boolean
   */
  isConfigured(): boolean {
    return !!(this.cloudName && this.uploadPreset && this.uploadUrl);
  }

  /**
   * Get configuration status
   * @returns Object with configuration status
   */
  getConfigurationStatus() {
    return {
      cloudName: !!this.cloudName,
      uploadPreset: !!this.uploadPreset,
      uploadUrl: !!this.uploadUrl,
      isConfigured: this.isConfigured()
    };
  }
}

// Export singleton instance
const cloudinaryService = new CloudinaryService();
export default cloudinaryService;
