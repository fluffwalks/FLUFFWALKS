-- V4__Add_gender_to_users.sql
-- Purpose: Add gender column to users table

ALTER TABLE users
ADD COLUMN IF NOT EXISTS gender VARCHAR(20);

-- Optional normalization could be added later (enum table/check constraint)


