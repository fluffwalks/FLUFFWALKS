-- V3__Enhance_pets_table_with_JSONB.sql
-- Enhance pets table with JSONB fields for comprehensive pet management

-- Add new columns to pets table
ALTER TABLE pets 
ADD COLUMN IF NOT EXISTS gender VARCHAR(20),
ADD COLUMN IF NOT EXISTS special_instructions TEXT,
ADD COLUMN IF NOT EXISTS photos JSONB,
ADD COLUMN IF NOT EXISTS health_info JSONB,
ADD COLUMN IF NOT EXISTS preferences JSONB,
ADD COLUMN IF NOT EXISTS emergency_contacts JSONB,
ADD COLUMN IF NOT EXISTS physical_identification JSONB,
ADD COLUMN IF NOT EXISTS verification JSONB;

-- Create indexes for better JSONB query performance
CREATE INDEX IF NOT EXISTS idx_pets_photos ON pets USING GIN (photos);
CREATE INDEX IF NOT EXISTS idx_pets_health_info ON pets USING GIN (health_info);
CREATE INDEX IF NOT EXISTS idx_pets_preferences ON pets USING GIN (preferences);
CREATE INDEX IF NOT EXISTS idx_pets_emergency_contacts ON pets USING GIN (emergency_contacts);
CREATE INDEX IF NOT EXISTS idx_pets_physical_identification ON pets USING GIN (physical_identification);
CREATE INDEX IF NOT EXISTS idx_pets_verification ON pets USING GIN (verification);

-- Create specific indexes for common JSONB queries (using BTREE for text fields)
CREATE INDEX IF NOT EXISTS idx_pets_verification_status ON pets USING BTREE ((verification->>'verificationStatus'));
CREATE INDEX IF NOT EXISTS idx_pets_energy_level ON pets USING BTREE ((preferences->'walking'->>'energyLevel'));
CREATE INDEX IF NOT EXISTS idx_pets_walking_pace ON pets USING BTREE ((preferences->'walking'->>'pace'));
CREATE INDEX IF NOT EXISTS idx_pets_social_behavior ON pets USING BTREE ((preferences->'walking'->>'socialBehavior'));
CREATE INDEX IF NOT EXISTS idx_pets_microchip_company ON pets USING BTREE ((physical_identification->'microchip'->>'company'));

-- Create indexes for array operations (keep GIN for arrays)
CREATE INDEX IF NOT EXISTS idx_pets_allergies ON pets USING GIN ((health_info->'allergies'));
CREATE INDEX IF NOT EXISTS idx_pets_preferred_terrain ON pets USING GIN ((preferences->'walking'->'preferredTerrain'));
CREATE INDEX IF NOT EXISTS idx_pets_weather_preferences ON pets USING GIN ((preferences->'walking'->'weatherPreferences'));
CREATE INDEX IF NOT EXISTS idx_pets_special_needs ON pets USING GIN ((preferences->'walking'->'specialNeeds'));

-- Add constraints for enum values
ALTER TABLE pets 
ADD CONSTRAINT chk_pets_gender CHECK (gender IN ('MALE', 'FEMALE', 'UNKNOWN'));

-- Update existing pets with default values for new JSONB fields
UPDATE pets SET 
    gender = 'UNKNOWN',
    special_instructions = description,
    photos = '[]'::jsonb,
    health_info = '{"vaccinations": [], "medicalConditions": [], "medications": [], "allergies": [], "healthCertificates": []}'::jsonb,
    preferences = '{"walking": {"durationMinutes": 30, "pace": "MODERATE", "energyLevel": 3, "socialBehavior": "FRIENDLY", "specialNeeds": [], "preferredTerrain": [], "weatherPreferences": [], "avoidOtherDogs": false, "leashRequired": true}}'::jsonb,
    emergency_contacts = '[]'::jsonb,
    physical_identification = '{"distinctiveMarkings": [], "hasGpsTracker": false}'::jsonb,
    verification = '{"verificationStatus": "PENDING", "submittedAt": "2024-01-01T00:00:00", "requiredDocuments": ["clear_photos", "vaccination_records", "health_certificate", "microchip_info"], "completedDocuments": [], "pendingDocuments": ["clear_photos", "vaccination_records", "health_certificate", "microchip_info"], "verificationHistory": [{"action": "SUBMITTED", "date": "2024-01-01T00:00:00", "notes": "Initial submission", "performedBy": "SYSTEM"}]}'::jsonb
WHERE photos IS NULL;

-- Make new columns NOT NULL after setting default values
ALTER TABLE pets 
ALTER COLUMN gender SET NOT NULL,
ALTER COLUMN photos SET NOT NULL,
ALTER COLUMN health_info SET NOT NULL,
ALTER COLUMN preferences SET NOT NULL,
ALTER COLUMN emergency_contacts SET NOT NULL,
ALTER COLUMN physical_identification SET NOT NULL,
ALTER COLUMN verification SET NOT NULL;

-- Add comments for documentation
COMMENT ON COLUMN pets.gender IS 'Pet gender: MALE, FEMALE, or UNKNOWN';
COMMENT ON COLUMN pets.special_instructions IS 'Special instructions for pet care and walking';
COMMENT ON COLUMN pets.photos IS 'JSONB array of pet photos with metadata';
COMMENT ON COLUMN pets.health_info IS 'JSONB object containing health information, vaccinations, and medical records';
COMMENT ON COLUMN pets.preferences IS 'JSONB object containing walking preferences, energy level, and behavior';
COMMENT ON COLUMN pets.emergency_contacts IS 'JSONB array of emergency contact information';
COMMENT ON COLUMN pets.physical_identification IS 'JSONB object containing microchip, markings, and identification details';
COMMENT ON COLUMN pets.verification IS 'JSONB object containing verification status and document tracking';

-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_pets_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for updated_at (if not already exists)
DROP TRIGGER IF EXISTS update_pets_updated_at ON pets;
CREATE TRIGGER update_pets_updated_at 
    BEFORE UPDATE ON pets
    FOR EACH ROW EXECUTE FUNCTION update_pets_updated_at();

-- Insert sample data for testing (optional)
INSERT INTO pets (name, breed, size, age_in_months, description, owner_id, gender, special_instructions, photos, health_info, preferences, emergency_contacts, physical_identification, verification)
VALUES (
    'Buddy',
    'Golden Retriever',
    'LARGE',
    24,
    'Friendly and energetic golden retriever',
    1,
    'MALE',
    'Loves treats and belly rubs!',
    '[{"id": "photo_001", "url": "https://example.com/buddy1.jpg", "description": "Front view", "isPrimary": true, "storagePath": "pets/1/photo1.jpg", "fileSize": 2500000, "dimensions": {"width": 800, "height": 600}, "uploadedAt": "2024-01-15T10:30:00Z"}]'::jsonb,
    '{"vaccinations": [{"id": "vax_001", "name": "Rabies", "dateGiven": "2024-01-15T00:00:00Z", "expiryDate": "2025-01-15T00:00:00Z", "administeredBy": "Dr. Smith", "isRequired": true}], "medicalConditions": [], "medications": [], "allergies": [], "healthCertificates": []}'::jsonb,
    '{"walking": {"durationMinutes": 45, "pace": "MODERATE", "energyLevel": 4, "socialBehavior": "FRIENDLY", "specialNeeds": [], "preferredTerrain": ["PAVEMENT", "PARK"], "weatherPreferences": ["SUNNY", "CLOUDY"], "avoidOtherDogs": false, "leashRequired": true}}'::jsonb,
    '[]'::jsonb,
    '{"microchipNumber": "985141000000000", "distinctiveMarkings": ["White patch on chest"], "collarColor": "Red", "collarSize": "Large"}'::jsonb,
    '{"verificationStatus": "PENDING", "submittedAt": "2024-01-15T10:00:00Z", "requiredDocuments": ["clear_photos", "vaccination_records", "health_certificate", "microchip_info"], "completedDocuments": [], "pendingDocuments": ["clear_photos", "vaccination_records", "health_certificate", "microchip_info"], "verificationHistory": [{"action": "SUBMITTED", "date": "2024-01-15T10:00:00Z", "notes": "Initial submission", "performedBy": "SYSTEM"}]}'::jsonb
) ON CONFLICT (id) DO NOTHING;

