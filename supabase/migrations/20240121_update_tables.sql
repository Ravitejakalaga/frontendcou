-- Drop existing foreign key constraints if they exist
ALTER TABLE IF EXISTS learners_preferences 
    DROP CONSTRAINT IF EXISTS learners_preferences_user_id_fkey;

ALTER TABLE IF EXISTS instructors_preferences 
    DROP CONSTRAINT IF EXISTS instructors_preferences_user_id_fkey;

-- Modify user_id columns to VARCHAR
ALTER TABLE IF EXISTS learners_preferences 
    ALTER COLUMN user_id TYPE VARCHAR USING user_id::VARCHAR;

ALTER TABLE IF EXISTS instructors_preferences 
    ALTER COLUMN user_id TYPE VARCHAR USING user_id::VARCHAR;

-- Add new foreign key constraints
ALTER TABLE learners_preferences
    ADD CONSTRAINT learners_preferences_user_id_fkey 
    FOREIGN KEY (user_id) 
    REFERENCES login_users(provider_user_id)
    ON DELETE CASCADE;

ALTER TABLE instructors_preferences
    ADD CONSTRAINT instructors_preferences_user_id_fkey 
    FOREIGN KEY (user_id) 
    REFERENCES login_users(provider_user_id)
    ON DELETE CASCADE;

-- Update RLS policies for learners_preferences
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

-- Update RLS policies for instructors_preferences
DROP POLICY IF EXISTS "Users can insert their own preferences" ON instructors_preferences;
DROP POLICY IF EXISTS "Users can view their own preferences" ON instructors_preferences;
DROP POLICY IF EXISTS "Users can update their own preferences" ON instructors_preferences;

CREATE POLICY "Users can insert their own preferences"
    ON instructors_preferences FOR INSERT
    WITH CHECK (user_id IN (SELECT provider_user_id FROM login_users));

CREATE POLICY "Users can view their own preferences"
    ON instructors_preferences FOR SELECT
    USING (user_id IN (SELECT provider_user_id FROM login_users));

CREATE POLICY "Users can update their own preferences"
    ON instructors_preferences FOR UPDATE
    USING (user_id IN (SELECT provider_user_id FROM login_users))
    WITH CHECK (user_id IN (SELECT provider_user_id FROM login_users));

-- Enable RLS on both tables
ALTER TABLE learners_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE instructors_preferences ENABLE ROW LEVEL SECURITY; 