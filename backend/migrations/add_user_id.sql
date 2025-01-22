-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Add user_id column if it doesn't exist
DO $$ 
BEGIN 
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'learners_preferences' 
        AND column_name = 'user_id'
    ) THEN
        ALTER TABLE learners_preferences 
        ADD COLUMN user_id VARCHAR REFERENCES login_users(provider_user_id);
    END IF;
END $$;

-- Enable RLS if not already enabled
ALTER TABLE learners_preferences ENABLE ROW LEVEL SECURITY;

-- Create or replace RLS policies
DROP POLICY IF EXISTS "Users can insert their own preferences" ON learners_preferences;
DROP POLICY IF EXISTS "Users can view their own preferences" ON learners_preferences;
DROP POLICY IF EXISTS "Users can update their own preferences" ON learners_preferences;

CREATE POLICY "Users can insert their own preferences"
    ON learners_preferences FOR INSERT
    WITH CHECK (user_id IN (SELECT provider_user_id FROM login_users));

CREATE POLICY "Users can view their own preferences"
    ON learners_preferences FOR SELECT
    USING (user_id IN (SELECT provider_user_id FROM login_users));

CREATE POLICY "Users can update their own preferences"
    ON learners_preferences FOR UPDATE
    USING (user_id IN (SELECT provider_user_id FROM login_users))
    WITH CHECK (user_id IN (SELECT provider_user_id FROM login_users)); 