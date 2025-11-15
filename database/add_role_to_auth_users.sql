-- Add role column to auth_users table for admin functionality
ALTER TABLE auth_users ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin'));

-- Update existing users to have 'user' role if NULL
UPDATE auth_users SET role = 'user' WHERE role IS NULL;

-- Create index for role lookups
CREATE INDEX IF NOT EXISTS idx_auth_users_role ON auth_users(role);

