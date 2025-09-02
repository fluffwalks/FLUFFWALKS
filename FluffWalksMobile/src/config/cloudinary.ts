// Cloudinary Configuration for FluffWalks
// This file contains all Cloudinary-related configuration and constants

import {
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_UPLOAD_PRESET,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET
} from '@env';

export const CLOUDINARY_CONFIG = {
  // Cloudinary Cloud Name (from environment variable)
  cloudName: CLOUDINARY_CLOUD_NAME ,
  
  // Upload Preset (from environment variable)
  uploadPreset: CLOUDINARY_UPLOAD_PRESET ,
  
  // API Configuration (for backend use only)
  apiKey: CLOUDINARY_API_KEY ,
  apiSecret: CLOUDINARY_API_SECRET ,
  
  // Upload URL
  uploadUrl: 'https://api.cloudinary.com/v1_1',
  
  // Default transformation parameters
  defaultTransformations: {
    quality: 'auto',
    fetchFormat: 'auto',
    width: 1200,
    height: 1200,
    crop: 'limit'
  },
  
  // Thumbnail transformation parameters
  thumbnailTransformations: {
    quality: 'auto',
    fetchFormat: 'auto',
    width: 300,
    height: 300,
    crop: 'fill',
    gravity: 'auto'
  }
};

// Cloudinary upload endpoints
export const CLOUDINARY_ENDPOINTS = {
  upload: `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`,
  delete: `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/destroy`,
  transform: `https://res.cloudinary.com/${CLOUDINARY_CONFIG.cloudName}/image/upload`
};

// Photo upload configuration
export const PHOTO_UPLOAD_CONFIG = {
  maxFileSize: 10 * 1024 * 1024, // 10MB
  allowedFormats: ['jpg', 'jpeg', 'png', 'webp'],
  maxPhotosPerPet: 10,
  compressionQuality: 0.8,
  thumbnailSize: 300,
  fullSize: 1200
};

// Error messages
export const UPLOAD_ERROR_MESSAGES = {
  fileTooLarge: 'File size exceeds 10MB limit',
  invalidFormat: 'Only JPG, PNG, and WebP formats are allowed',
  uploadFailed: 'Failed to upload image. Please try again.',
  networkError: 'Network error. Please check your connection.',
  quotaExceeded: 'Photo limit reached. Please remove some photos first.'
};

// Success messages
export const UPLOAD_SUCCESS_MESSAGES = {
  photoUploaded: 'Photo uploaded successfully!',
  photoDeleted: 'Photo deleted successfully!',
  photoUpdated: 'Photo updated successfully!',
  primaryPhotoSet: 'Primary photo updated!'
};
