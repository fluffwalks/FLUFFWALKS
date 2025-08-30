-- V3__Add_address_to_users.sql
-- Purpose: Add address column to users table for storing user mailing/location address

ALTER TABLE users
ADD COLUMN IF NOT EXISTS address VARCHAR(255);

-- Optional: backfill or set default can be done here if needed
-- UPDATE users SET address = '' WHERE address IS NULL;


