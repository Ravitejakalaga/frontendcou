-- Drop the user_id foreign key constraint since we're not using Supabase auth
ALTER TABLE public.login_users
DROP CONSTRAINT IF EXISTS login_users_user_id_fkey;

-- Drop the user_id column since we're not using Supabase auth
ALTER TABLE public.login_users
DROP COLUMN IF EXISTS user_id;

-- Add access_token column for storing OAuth tokens
ALTER TABLE public.login_users
ADD COLUMN IF NOT EXISTS access_token TEXT;

-- Update RLS policies
DROP POLICY IF EXISTS "Users can view own login data" ON public.login_users;
DROP POLICY IF EXISTS "Service role can manage all login data" ON public.login_users;

-- Create new policies
CREATE POLICY "Allow read access to own data"
    ON public.login_users
    FOR SELECT
    USING (provider_user_id = current_setting('request.jwt.claims')::json->>'sub');

CREATE POLICY "Allow insert for new users"
    ON public.login_users
    FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Allow update own data"
    ON public.login_users
    FOR UPDATE
    USING (provider_user_id = current_setting('request.jwt.claims')::json->>'sub');

-- Create index on provider and provider_user_id
CREATE INDEX IF NOT EXISTS idx_login_users_provider_id 
ON public.login_users(provider, provider_user_id); 