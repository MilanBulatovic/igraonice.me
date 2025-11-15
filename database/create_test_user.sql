-- Create test user with hashed password
-- Email: m6hend0tvv@bltiwd.com
-- Password: shd*k9405nc05&&QUPnX

-- First, create user in auth_users table
INSERT INTO auth_users (id, email, name, "emailVerified", role, image)
VALUES (
  gen_random_uuid()::text,
  'm6hend0tvv@bltiwd.com',
  'Test User',
  NULL,
  'admin',
  NULL
)
ON CONFLICT (email) DO NOTHING
RETURNING id, email;

-- Get the user ID (you'll need to run this separately or use a variable)
-- Then create the account with hashed password
-- Note: You need to hash the password first using Node.js/argon2

-- Example SQL to create account (after getting user_id):
-- INSERT INTO auth_accounts ("userId", provider, "providerAccountId", extra_data)
-- VALUES (
--   '<user_id_from_above>',
--   'credentials',
--   '<user_id_from_above>',
--   jsonb_build_object('password', '<hashed_password_here>')
-- )
-- ON CONFLICT DO NOTHING;

