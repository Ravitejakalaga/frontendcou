-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create login_users table
CREATE TABLE public.login_users (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    provider VARCHAR(50) NOT NULL,
    provider_user_id VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    username VARCHAR(255),
    full_name VARCHAR(255),
    avatar_url TEXT,
    provider_raw_data JSONB,
    last_sign_in TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    UNIQUE(provider, provider_user_id)
);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_login_users_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc', NOW());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_login_users_updated_at
    BEFORE UPDATE ON public.login_users
    FOR EACH ROW
    EXECUTE FUNCTION update_login_users_updated_at();

-- Enable RLS
ALTER TABLE public.login_users ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Allow read access to all users"
    ON public.login_users
    FOR SELECT
    TO PUBLIC;

CREATE POLICY "Service role can manage all login data"
    ON public.login_users
    FOR ALL
    USING (true); 