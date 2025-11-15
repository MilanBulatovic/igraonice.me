-- Migration script to consolidate on auth_users table
-- This removes the dependency on the unused 'users' table

-- Step 1: Drop foreign key constraints from playrooms
ALTER TABLE playrooms 
  DROP CONSTRAINT IF EXISTS playrooms_user_id_fkey;

-- Step 2: Drop foreign key constraints from reviews  
ALTER TABLE reviews 
  DROP CONSTRAINT IF EXISTS reviews_user_id_fkey;

-- Step 3: Add foreign key constraints to auth_users
ALTER TABLE playrooms 
  ADD CONSTRAINT playrooms_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE CASCADE;

ALTER TABLE reviews 
  ADD CONSTRAINT reviews_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE CASCADE;

-- Step 4: Drop the unused 'users' table
-- All data should already be in auth_users, so this is safe to remove
DROP TABLE IF EXISTS users CASCADE;

-- Note: auth_session table can be kept for now, even if not actively used
-- It doesn't cause any issues and might be needed if you switch to database sessions later

