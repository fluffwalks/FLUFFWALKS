-- V2__Seed_sample_data.sql
-- Sample data for development and testing

-- Insert sample users (passwords are all 'password123')
INSERT INTO users (username, email, password, first_name, last_name, role, is_active, is_email_verified) VALUES
('john_owner', 'john.owner@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'John', 'Smith', 'PET_OWNER', true, true),
('sarah_walker', 'sarah.walker@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Sarah', 'Johnson', 'WALKER', true, true),
('mike_owner', 'mike.owner@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Mike', 'Davis', 'PET_OWNER', true, true),
('emma_walker', 'emma.walker@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Emma', 'Wilson', 'WALKER', true, true)
ON CONFLICT (username) DO NOTHING;

-- Insert sample pets
INSERT INTO pets (name, breed, size, age_in_months, description, special_needs, owner_id, profile_image_url) VALUES
('Buddy', 'Golden Retriever', 'LARGE', 36, 'Friendly and energetic dog who loves walks', 'None', 
 (SELECT id FROM users WHERE username = 'john_owner'), 'https://example.com/buddy.jpg'),
('Luna', 'Persian', 'SMALL', 24, 'Calm and affectionate cat', 'None', 
 (SELECT id FROM users WHERE username = 'john_owner'), 'https://example.com/luna.jpg'),
('Max', 'Labrador', 'LARGE', 48, 'Playful and obedient dog', 'None', 
 (SELECT id FROM users WHERE username = 'mike_owner'), 'https://example.com/max.jpg'),
('Bella', 'Beagle', 'MEDIUM', 12, 'Young and curious puppy', 'None', 
 (SELECT id FROM users WHERE username = 'mike_owner'), 'https://example.com/bella.jpg')
ON CONFLICT DO NOTHING;

-- Insert sample walks
INSERT INTO walks (description, scheduled_time, duration_minutes, status, owner_id, walker_id, pet_id) VALUES
('Morning walk in the park', CURRENT_TIMESTAMP + INTERVAL '1 day', 30, 'SCHEDULED',
 (SELECT id FROM users WHERE username = 'john_owner'), 
 (SELECT id FROM users WHERE username = 'sarah_walker'),
 (SELECT id FROM pets WHERE name = 'Buddy')),
('Afternoon stroll', CURRENT_TIMESTAMP + INTERVAL '2 days', 45, 'SCHEDULED',
 (SELECT id FROM users WHERE username = 'mike_owner'), 
 (SELECT id FROM users WHERE username = 'emma_walker'),
 (SELECT id FROM pets WHERE name = 'Max')),
('Evening walk', CURRENT_TIMESTAMP + INTERVAL '3 days', 30, 'SCHEDULED',
 (SELECT id FROM users WHERE username = 'john_owner'), 
 (SELECT id FROM users WHERE username = 'emma_walker'),
 (SELECT id FROM pets WHERE name = 'Luna'))
ON CONFLICT DO NOTHING;

-- Insert sample payments
INSERT INTO payments (amount, currency, status, payment_method, walk_id, payer_id, recipient_id, transaction_id) VALUES
(25.00, 'USD', 'COMPLETED', 'CREDIT_CARD',
 (SELECT id FROM walks WHERE description = 'Morning walk in the park'),
 (SELECT id FROM users WHERE username = 'john_owner'),
 (SELECT id FROM users WHERE username = 'sarah_walker'),
 'TXN_001'),
(30.00, 'USD', 'PENDING', 'CREDIT_CARD',
 (SELECT id FROM walks WHERE description = 'Afternoon stroll'),
 (SELECT id FROM users WHERE username = 'mike_owner'),
 (SELECT id FROM users WHERE username = 'emma_walker'),
 'TXN_002'),
(20.00, 'USD', 'PENDING', 'CREDIT_CARD',
 (SELECT id FROM walks WHERE description = 'Evening walk'),
 (SELECT id FROM users WHERE username = 'john_owner'),
 (SELECT id FROM users WHERE username = 'emma_walker'),
 'TXN_003')
ON CONFLICT DO NOTHING;

