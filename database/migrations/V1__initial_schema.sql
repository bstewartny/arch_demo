-- Initial schema creation for user profiles
CREATE TABLE user_profiles (
    client_id UUID PRIMARY KEY,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    notes TEXT
);

-- Create index on client_id for faster lookups
CREATE INDEX idx_user_profiles_client_id ON user_profiles(client_id);
