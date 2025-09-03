-- Migration: Create photos table for storing photo metadata
-- This table stores metadata about photos stored in Cloudinary, not the actual files

CREATE TABLE photos (
    id BIGSERIAL PRIMARY KEY,
    cloudinary_public_id VARCHAR(255) NOT NULL UNIQUE,
    cloudinary_url TEXT NOT NULL,
    cloudinary_secure_url TEXT NOT NULL,
    thumbnail_url TEXT,
    optimized_url TEXT,
    original_filename VARCHAR(255),
    file_size_bytes BIGINT,
    width INTEGER,
    height INTEGER,
    format VARCHAR(50),
    mime_type VARCHAR(100),
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER,
    upload_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    upload_error_message TEXT,
    metadata JSONB,
    pet_id BIGINT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_photos_pet_id ON photos(pet_id);
CREATE INDEX idx_photos_cloudinary_public_id ON photos(cloudinary_public_id);
CREATE INDEX idx_photos_upload_status ON photos(upload_status);
CREATE INDEX idx_photos_is_primary ON photos(is_primary);
CREATE INDEX idx_photos_display_order ON photos(display_order);
CREATE INDEX idx_photos_created_at ON photos(created_at);

-- Create composite indexes for common queries
CREATE INDEX idx_photos_pet_primary ON photos(pet_id, is_primary);
CREATE INDEX idx_photos_pet_order ON photos(pet_id, display_order);

-- Add foreign key constraint to pets table
ALTER TABLE photos 
ADD CONSTRAINT fk_photos_pet_id 
FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE;

-- Add check constraint for upload status
ALTER TABLE photos 
ADD CONSTRAINT chk_photos_upload_status 
CHECK (upload_status IN ('PENDING', 'SUCCESS', 'FAILED', 'PROCESSING'));

-- Add check constraint for file size (positive)
ALTER TABLE photos 
ADD CONSTRAINT chk_photos_file_size 
CHECK (file_size_bytes IS NULL OR file_size_bytes > 0);

-- Add check constraint for dimensions (positive)
ALTER TABLE photos 
ADD CONSTRAINT chk_photos_dimensions 
CHECK (
    (width IS NULL AND height IS NULL) OR 
    (width IS NOT NULL AND height IS NOT NULL AND width > 0 AND height > 0)
);

-- Create trigger to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_photos_updated_at 
    BEFORE UPDATE ON photos 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Add comment to table
COMMENT ON TABLE photos IS 'Stores metadata about pet photos uploaded to Cloudinary';
COMMENT ON COLUMN photos.cloudinary_public_id IS 'Unique identifier for the photo in Cloudinary';
COMMENT ON COLUMN photos.cloudinary_url IS 'HTTP URL for the photo in Cloudinary';
COMMENT ON COLUMN photos.cloudinary_secure_url IS 'HTTPS URL for the photo in Cloudinary';
COMMENT ON COLUMN photos.thumbnail_url IS 'URL for the thumbnail version of the photo';
COMMENT ON COLUMN photos.optimized_url IS 'URL for the optimized version of the photo';
COMMENT ON COLUMN photos.is_primary IS 'Whether this photo is the primary photo for the pet';
COMMENT ON COLUMN photos.display_order IS 'Order in which photos should be displayed';
COMMENT ON COLUMN photos.upload_status IS 'Current status of the photo upload';
COMMENT ON COLUMN photos.metadata IS 'Additional metadata stored as JSON';
