// Photo-related types and interfaces for FluffWalks

// Basic photo information
export interface PetPhoto {
  id: string;
  publicId: string; // Cloudinary public ID
  url: string; // Full resolution URL
  thumbnailUrl: string; // Thumbnail URL
  format: 'jpg' | 'jpeg' | 'png' | 'webp';
  fileSize: number; // File size in bytes
  width: number; // Image width
  height: number; // Image height
  isPrimary: boolean; // Whether this is the primary photo
  displayOrder: number; // Order in which photos are displayed
  caption?: string; // Optional photo caption
  tags?: string[]; // Optional tags for the photo
  createdAt: Date;
  updatedAt: Date;
}

// Photo upload request
export interface PhotoUploadRequest {
  file: File | Blob;
  publicId?: string; // Optional: for updating existing photos
  caption?: string;
  tags?: string[];
  isPrimary?: boolean;
  displayOrder?: number;
}

// Photo upload response from Cloudinary
export interface CloudinaryUploadResponse {
  public_id: string;
  secure_url: string;
  format: string;
  bytes: number;
  width: number;
  height: number;
  created_at: string;
  resource_type: string;
  tags?: string[];
}

// Photo upload result after processing
export interface PhotoUploadResult {
  success: boolean;
  photo?: PetPhoto;
  error?: string;
  uploadTime?: number; // Time taken to upload in milliseconds
}

// Photo deletion request
export interface PhotoDeleteRequest {
  publicId: string;
  petId: string;
}

// Photo deletion response
export interface PhotoDeleteResponse {
  success: boolean;
  message?: string;
  error?: string;
}

// Photo update request
export interface PhotoUpdateRequest {
  publicId: string;
  caption?: string;
  tags?: string[];
  isPrimary?: boolean;
  displayOrder?: number;
}

// Photo reorder request
export interface PhotoReorderRequest {
  petId: string;
  photoOrders: Array<{
    publicId: string;
    displayOrder: number;
  }>;
}

// Photo gallery state
export interface PhotoGalleryState {
  photos: PetPhoto[];
  selectedPhoto?: PetPhoto;
  isUploading: boolean;
  uploadProgress: number;
  error?: string;
  primaryPhotoId?: string;
}

// Photo capture options
export interface PhotoCaptureOptions {
  quality?: number; // 0.1 to 1.0
  maxWidth?: number;
  maxHeight?: number;
  allowsEditing?: boolean;
  aspect?: [number, number]; // Aspect ratio [width, height]
  cameraType?: 'front' | 'back';
  flashMode?: 'on' | 'off' | 'auto';
}

// Photo picker options
export interface PhotoPickerOptions {
  mediaTypes?: 'All' | 'Videos' | 'Photos';
  allowsMultipleSelection?: boolean;
  selectionLimit?: number;
  quality?: number;
  allowsEditing?: boolean;
  aspect?: [number, number];
  base64?: boolean;
}

// Photo processing options
export interface PhotoProcessingOptions {
  compress?: boolean;
  quality?: number;
  maxWidth?: number;
  maxHeight?: number;
  format?: 'jpeg' | 'png' | 'webp';
  generateThumbnail?: boolean;
  thumbnailSize?: number;
  rotate?: number; // Degrees to rotate
  crop?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

// Photo validation result
export interface PhotoValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

// Photo upload progress
export interface PhotoUploadProgress {
  loaded: number;
  total: number;
  percentage: number;
  speed?: number; // Bytes per second
  estimatedTime?: number; // Estimated time remaining in seconds
}

// Photo metadata
export interface PhotoMetadata {
  exif?: {
    make?: string;
    model?: string;
    dateTime?: string;
    gpsLatitude?: number;
    gpsLongitude?: number;
    orientation?: number;
  };
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  weather?: {
    temperature?: number;
    condition?: string;
    humidity?: number;
  };
}

// Photo filters and sorting
export interface PhotoFilters {
  format?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  sizeRange?: {
    min: number;
    max: number;
  };
  tags?: string[];
  isPrimary?: boolean;
}

export interface PhotoSortOptions {
  field: 'createdAt' | 'updatedAt' | 'fileSize' | 'width' | 'height' | 'displayOrder';
  direction: 'asc' | 'desc';
}

// Photo batch operations
export interface PhotoBatchOperation {
  type: 'delete' | 'update' | 'reorder' | 'tag' | 'untag';
  photoIds: string[];
  data?: any; // Additional data for the operation
}

// Photo sharing options
export interface PhotoSharingOptions {
  platforms: ('facebook' | 'twitter' | 'instagram' | 'whatsapp' | 'email')[];
  message?: string;
  includeLocation?: boolean;
  includeMetadata?: boolean;
}

// Photo backup and sync
export interface PhotoBackupOptions {
  autoBackup: boolean;
  backupFrequency: 'daily' | 'weekly' | 'monthly';
  backupLocation: 'cloudinary' | 'local' | 'both';
  includeMetadata: boolean;
  compressionLevel: 'low' | 'medium' | 'high';
}

// Photo analytics
export interface PhotoAnalytics {
  totalPhotos: number;
  totalStorage: number; // in bytes
  averagePhotoSize: number;
  mostUsedFormats: Array<{
    format: string;
    count: number;
    percentage: number;
  }>;
  uploadTrends: Array<{
    date: string;
    count: number;
    totalSize: number;
  }>;
  popularTags: Array<{
    tag: string;
    count: number;
  }>;
}
