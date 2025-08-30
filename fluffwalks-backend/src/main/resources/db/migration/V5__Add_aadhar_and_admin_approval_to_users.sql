-- V5__Add_aadhar_and_admin_approval_to_users.sql
-- Add Aadhar number and Admin Approval columns to users table

-- Add Aadhar number column (encrypted)
ALTER TABLE users ADD COLUMN IF NOT EXISTS aadhar_number VARCHAR(255);

-- Add Admin Approval column
ALTER TABLE users ADD COLUMN IF NOT EXISTS admin_approval_status VARCHAR(20) DEFAULT 'PENDING';

-- Add comment to explain the admin_approval_status values
COMMENT ON COLUMN users.admin_approval_status IS 'Status values: PENDING, APPROVED, REJECTED';

-- Create index for admin approval status for better query performance
CREATE INDEX IF NOT EXISTS idx_users_admin_approval_status ON users(admin_approval_status);

-- Create index for aadhar number (for admin queries)
CREATE INDEX IF NOT EXISTS idx_users_aadhar_number ON users(aadhar_number);

-- Update existing admin user to have approved status
UPDATE users SET admin_approval_status = 'APPROVED' WHERE role = 'ADMIN';
