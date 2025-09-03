-- V4__Add_user_profile_fields.sql
-- Add new profile fields to users table

-- Add new columns to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS gender VARCHAR(20),
ADD COLUMN IF NOT EXISTS address TEXT,
ADD COLUMN IF NOT EXISTS aadhar_number VARCHAR(12),
ADD COLUMN IF NOT EXISTS admin_approval_status VARCHAR(20) DEFAULT 'PENDING',
ADD COLUMN IF NOT EXISTS admin_approval_date TIMESTAMP,
ADD COLUMN IF NOT EXISTS admin_approval_notes TEXT;

-- Add constraints for enum values
ALTER TABLE users 
ADD CONSTRAINT chk_users_gender CHECK (gender IN ('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY')),
ADD CONSTRAINT chk_users_admin_approval_status CHECK (admin_approval_status IN ('PENDING', 'APPROVED', 'REJECTED', 'UNDER_REVIEW'));

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_users_gender ON users(gender);
CREATE INDEX IF NOT EXISTS idx_users_aadhar_number ON users(aadhar_number);
CREATE INDEX IF NOT EXISTS idx_users_admin_approval_status ON users(admin_approval_status);

-- Add comments for documentation
COMMENT ON COLUMN users.gender IS 'User gender: MALE, FEMALE, OTHER, or PREFER_NOT_TO_SAY';
COMMENT ON COLUMN users.address IS 'User residential address';
COMMENT ON COLUMN users.aadhar_number IS 'User Aadhar number (12 digits)';
COMMENT ON COLUMN users.admin_approval_status IS 'Admin approval status: PENDING, APPROVED, REJECTED, or UNDER_REVIEW';
COMMENT ON COLUMN users.admin_approval_date IS 'Date when admin approval was given';
COMMENT ON COLUMN users.admin_approval_notes IS 'Admin notes for approval/rejection';

-- Update existing users with default values for new fields
UPDATE users SET 
    gender = 'PREFER_NOT_TO_SAY',
    address = 'Address not provided',
    aadhar_number = NULL,
    admin_approval_status = CASE 
        WHEN role = 'ADMIN' THEN 'APPROVED'
        ELSE 'PENDING'
    END,
    admin_approval_date = CASE 
        WHEN role = 'ADMIN' THEN CURRENT_TIMESTAMP
        ELSE NULL
    END,
    admin_approval_notes = CASE 
        WHEN role = 'ADMIN' THEN 'Auto-approved admin user'
        ELSE NULL
    END
WHERE gender IS NULL;

-- Make gender and admin_approval_status NOT NULL after setting default values
ALTER TABLE users 
ALTER COLUMN gender SET NOT NULL,
ALTER COLUMN admin_approval_status SET NOT NULL;

-- Insert sample data for testing (optional)
INSERT INTO users (username, email, password, first_name, last_name, role, is_active, is_email_verified, gender, address, aadhar_number, admin_approval_status, admin_approval_date, admin_approval_notes)
VALUES (
    'test_user_profile',
    'test.profile@example.com',
    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password123
    'Test',
    'User',
    'PET_OWNER',
    true,
    true,
    'MALE',
    '123 Test Street, Test City, TC 12345',
    '123456789012',
    'APPROVED',
    CURRENT_TIMESTAMP,
    'Sample user for testing new profile fields'
) ON CONFLICT (username) DO NOTHING;



