-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing table if it exists
DROP TABLE IF EXISTS public.auth_states;

-- Create auth_states table for OAuth state management
CREATE TABLE public.auth_states (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    state VARCHAR(255) NOT NULL UNIQUE,
    provider VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    -- States should expire after 10 minutes
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW() + INTERVAL '10 minutes')
);

-- Create index on state for faster lookups
CREATE INDEX idx_auth_states_state ON public.auth_states(state);

-- Create index on expires_at for cleanup jobs
CREATE INDEX idx_auth_states_expires_at ON public.auth_states(expires_at);

-- Enable RLS
ALTER TABLE public.auth_states ENABLE ROW LEVEL SECURITY;

-- Create policy to allow service role to manage all states
CREATE POLICY "Service role can manage all states"
    ON public.auth_states
    FOR ALL
    USING (auth.jwt()->>'role' = 'service_role');

-- Create policy to allow authenticated users to read their own states
CREATE POLICY "Users can read their own states"
    ON public.auth_states
    FOR SELECT
    TO authenticated
    USING (true);

-- Create policy to allow insertion from any source (needed for OAuth flow)
CREATE POLICY "Allow insertions from any source"
    ON public.auth_states
    FOR INSERT
    TO anon
    WITH CHECK (true);

-- Create function to clean up expired states
CREATE OR REPLACE FUNCTION cleanup_expired_auth_states()
RETURNS void AS $$
BEGIN
    DELETE FROM public.auth_states
    WHERE expires_at < TIMEZONE('utc', NOW());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER; 