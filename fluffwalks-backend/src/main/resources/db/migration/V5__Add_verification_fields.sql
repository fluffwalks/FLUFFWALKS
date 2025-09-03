-- Add verification fields to users table
ALTER TABLE users 
ADD COLUMN verification_status VARCHAR(20) DEFAULT 'PENDING',
ADD COLUMN verification_submitted_at TIMESTAMP,
ADD COLUMN verification_approved_at TIMESTAMP,
ADD COLUMN verification_notes TEXT;

-- Create index on verification_status for better query performance
CREATE INDEX idx_users_verification_status ON users(verification_status);

-- Update existing users to have PENDING verification status
UPDATE users SET verification_status = 'PENDING' WHERE verification_status IS NULL;
