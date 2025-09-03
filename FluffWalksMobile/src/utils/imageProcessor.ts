import * as ImageManipulator from 'expo-image-manipulator';
import { PHOTO_UPLOAD_CONFIG } from '../config/cloudinary';

// Interface for processed image result
export interface ProcessedImage {
  uri: string;
  width: number;
  height: number;
  size: number; // in bytes
  format: 'jpeg' | 'png' | 'webp';
}

// Interface for image processing options
export interface ImageProcessingOptions {
  quality?: number;
  maxWidth?: number;
  maxHeight?: number;
  format?: 'jpeg' | 'png' | 'webp';
  compress?: boolean;
}

/**
 * Process and optimize an image for upload
 * @param imageUri - URI of the image to process
 * @param options - Processing options
 * @returns Promise<ProcessedImage>
 */
export const processImage = async (
  imageUri: string,
  options: ImageProcessingOptions = {}
): Promise<ProcessedImage> => {
  try {
    const {
      quality = PHOTO_UPLOAD_CONFIG.compressionQuality,
      maxWidth = PHOTO_UPLOAD_CONFIG.fullSize,
      maxHeight = PHOTO_UPLOAD_CONFIG.fullSize,
      format = 'jpeg',
      compress = true
    } = options;

    console.log('🔄 Processing image:', { imageUri, options });

    // Get image info first
    const imageInfo = await ImageManipulator.manipulateAsync(
      imageUri,
      [],
      { base64: false, format: ImageManipulator.SaveFormat.JPEG }
    );

    console.log('📊 Original image info:', {
      width: imageInfo.width,
      height: imageInfo.height,
      format: imageInfo.format
    });

    // Calculate new dimensions while maintaining aspect ratio
    const { width, height } = calculateOptimalDimensions(
      imageInfo.width,
      imageInfo.height,
      maxWidth,
      maxHeight
    );

    console.log('📐 Calculated dimensions:', { width, height });

    // Process the image
    const processedImage = await ImageManipulator.manipulateAsync(
      imageUri,
      [
        {
          resize: {
            width,
            height
          }
        }
      ],
      {
        compress,
        format: format === 'jpeg' ? ImageManipulator.SaveFormat.JPEG : 
                format === 'png' ? ImageManipulator.SaveFormat.PNG : 
                ImageManipulator.SaveFormat.WEBP,
        base64: false
      }
    );

    console.log('✅ Image processed successfully');

    return {
      uri: processedImage.uri,
      width: processedImage.width,
      height: processedImage.height,
      size: await getFileSize(processedImage.uri),
      format: processedImage.format as 'jpeg' | 'png' | 'webp'
    };
  } catch (error) {
    console.error('❌ Error processing image:', error);
    throw new Error(`Failed to process image: ${error.message}`);
  }
};

/**
 * Generate thumbnail from an image
 * @param imageUri - URI of the image
 * @param size - Thumbnail size (default: 300x300)
 * @returns Promise<ProcessedImage>
 */
export const generateThumbnail = async (
  imageUri: string,
  size: number = PHOTO_UPLOAD_CONFIG.thumbnailSize
): Promise<ProcessedImage> => {
  try {
    console.log('🔄 Generating thumbnail:', { imageUri, size });

    const thumbnail = await ImageManipulator.manipulateAsync(
      imageUri,
      [
        {
          resize: {
            width: size,
            height: size
          }
        }
      ],
      {
        compress: true,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: false
      }
    );

    console.log('✅ Thumbnail generated successfully');

    return {
      uri: thumbnail.uri,
      width: thumbnail.width,
      height: thumbnail.height,
      size: await getFileSize(thumbnail.uri),
      format: 'jpeg'
    };
  } catch (error) {
    console.error('❌ Error generating thumbnail:', error);
    throw new Error(`Failed to generate thumbnail: ${error.message}`);
  }
};

/**
 * Calculate optimal dimensions while maintaining aspect ratio
 * @param originalWidth - Original image width
 * @param originalHeight - Original image height
 * @param maxWidth - Maximum allowed width
 * @param maxHeight - Maximum allowed height
 * @returns Object with width and height
 */
const calculateOptimalDimensions = (
  originalWidth: number,
  originalHeight: number,
  maxWidth: number,
  maxHeight: number
): { width: number; height: number } => {
  const aspectRatio = originalWidth / originalHeight;

  let width = originalWidth;
  let height = originalHeight;

  // If image is larger than max dimensions, scale it down
  if (width > maxWidth || height > maxHeight) {
    if (width / maxWidth > height / maxHeight) {
      // Width is the limiting factor
      width = maxWidth;
      height = Math.round(width / aspectRatio);
    } else {
      // Height is the limiting factor
      height = maxHeight;
      width = Math.round(height * aspectRatio);
    }
  }

  return { width, height };
};

/**
 * Get file size of an image
 * @param uri - Image URI
 * @returns Promise<number> - File size in bytes
 */
const getFileSize = async (uri: string): Promise<number> => {
  try {
    // For local files, we can't easily get the size without additional libraries
    // This is a placeholder - in production, you might want to use react-native-fs
    // For now, we'll estimate based on dimensions and format
    return 0; // Placeholder
  } catch (error) {
    console.warn('⚠️ Could not determine file size:', error);
    return 0;
  }
};

/**
 * Validate image file
 * @param uri - Image URI
 * @param size - File size in bytes
 * @param format - File format
 * @returns Object with isValid boolean and error message if invalid
 */
export const validateImage = (
  uri: string,
  size: number,
  format: string
): { isValid: boolean; error?: string } => {
  // Check file size
  if (size > PHOTO_UPLOAD_CONFIG.maxFileSize) {
    return {
      isValid: false,
      error: `File size (${Math.round(size / 1024 / 1024)}MB) exceeds limit of ${Math.round(PHOTO_UPLOAD_CONFIG.maxFileSize / 1024 / 1024)}MB`
    };
  }

  // Check file format
  const fileExtension = format.toLowerCase();
  if (!PHOTO_UPLOAD_CONFIG.allowedFormats.includes(fileExtension)) {
    return {
      isValid: false,
      error: `File format ${fileExtension} is not supported. Allowed formats: ${PHOTO_UPLOAD_CONFIG.allowedFormats.join(', ')}`
    };
  }

  return { isValid: true };
};

/**
 * Convert image to base64 (useful for some upload scenarios)
 * @param imageUri - Image URI
 * @returns Promise<string> - Base64 encoded image
 */
export const imageToBase64 = async (imageUri: string): Promise<string> => {
  try {
    const result = await ImageManipulator.manipulateAsync(
      imageUri,
      [],
      { base64: true, format: ImageManipulator.SaveFormat.JPEG }
    );
    return result.base64 || '';
  } catch (error) {
    console.error('❌ Error converting image to base64:', error);
    throw new Error(`Failed to convert image to base64: ${error.message}`);
  }
};

/**
 * Rotate image by specified degrees
 * @param imageUri - Image URI
 * @param degrees - Degrees to rotate (90, 180, 270)
 * @returns Promise<ProcessedImage>
 */
export const rotateImage = async (
  imageUri: string,
  degrees: number
): Promise<ProcessedImage> => {
  try {
    console.log('🔄 Rotating image:', { imageUri, degrees });

    const rotatedImage = await ImageManipulator.manipulateAsync(
      imageUri,
      [
        {
          rotate: degrees
        }
      ],
      {
        compress: true,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: false
      }
    );

    console.log('✅ Image rotated successfully');

    return {
      uri: rotatedImage.uri,
      width: rotatedImage.width,
      height: rotatedImage.height,
      size: await getFileSize(rotatedImage.uri),
      format: 'jpeg'
    };
  } catch (error) {
    console.error('❌ Error rotating image:', error);
    throw new Error(`Failed to rotate image: ${error.message}`);
  }
};
