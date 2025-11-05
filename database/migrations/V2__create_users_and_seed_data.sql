-- Create users table for authentication
CREATE TABLE IF NOT EXISTS users (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on username for faster lookups
CREATE INDEX idx_users_username ON users(username);

-- Insert sample users
-- Password for all users is 'demo123'
-- bcrypt hash of 'demo123': $2b$12$ZNvT5ab9CINSY2zkrEimEO5BTFD83HjR3NOBfMOUs/Egtx9Iahp3K
INSERT INTO users (user_id, username, password_hash, is_admin) VALUES
    ('a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d', 'demo', '$2b$12$ZNvT5ab9CINSY2zkrEimEO5BTFD83HjR3NOBfMOUs/Egtx9Iahp3K', false),
    ('b2c3d4e5-f6a7-5b6c-9d0e-1f2a3b4c5d6e', 'admin', '$2b$12$ZNvT5ab9CINSY2zkrEimEO5BTFD83HjR3NOBfMOUs/Egtx9Iahp3K', true),
    ('c3d4e5f6-a7b8-6c7d-0e1f-2a3b4c5d6e7f', 'user1', '$2b$12$ZNvT5ab9CINSY2zkrEimEO5BTFD83HjR3NOBfMOUs/Egtx9Iahp3K', false),
    ('d4e5f6a7-b8c9-7d8e-1f2a-3b4c5d6e7f8a', 'user2', '$2b$12$ZNvT5ab9CINSY2zkrEimEO5BTFD83HjR3NOBfMOUs/Egtx9Iahp3K', false);

-- Insert user profiles matching the users
-- The client_id in user_profiles matches user_id in users table for consistency
INSERT INTO user_profiles (client_id, full_name, email, phone, notes) VALUES
    ('a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d', 'Demo User', 'demo@example.com', '+1-555-0123', 'This is a demo user profile for testing the architecture.'),
    ('b2c3d4e5-f6a7-5b6c-9d0e-1f2a3b4c5d6e', 'Admin User', 'admin@example.com', '555-0101', 'System administrator'),
    ('c3d4e5f6-a7b8-6c7d-0e1f-2a3b4c5d6e7f', 'Test User 1', 'user1@example.com', '555-0102', 'Regular user account'),
    ('d4e5f6a7-b8c9-7d8e-1f2a-3b4c5d6e7f8a', 'Test User 2', 'user2@example.com', '555-0103', 'Another regular user')
ON CONFLICT (client_id) DO NOTHING;