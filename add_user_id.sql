ALTER TABLE instructors_preferences 
ADD COLUMN user_id VARCHAR REFERENCES login_users(provider_user_id) not null;
