// Script to create test user with hashed password
import { hash } from 'argon2';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
config({ path: join(__dirname, '..', '.env') });

import sql from '../src/app/api/utils/sql.js';

async function createTestUser() {
  try {
    const email = 'm6hend0tvv@bltiwd.com';
    const password = 'shd*k9405nc05&&QUPnX';
    const name = 'Test User';
    
    // Hash the password
    console.log('Hashing password...');
    const hashedPassword = await hash(password);
    console.log('Password hashed successfully');
    console.log('Hashed password length:', hashedPassword.length);
    
    // Check if user already exists
    const existingUser = await sql`
      SELECT id FROM auth_users WHERE email = ${email}
    `;
    
    let userId;
    
    if (existingUser.length > 0) {
      userId = existingUser[0].id;
      console.log('User already exists, using existing ID:', userId);
    } else {
      // Create user
      const userResult = await sql`
        INSERT INTO auth_users (id, email, name, "emailVerified", role, image)
        VALUES (gen_random_uuid()::text, ${email}, ${name}, NULL, 'admin', NULL)
        RETURNING id, email
      `;
      
      userId = userResult[0].id;
      console.log('User created with ID:', userId);
    }
    
    // Check if account already exists
    const existingAccount = await sql`
      SELECT "userId" FROM auth_accounts 
      WHERE "userId" = ${userId} AND provider = 'credentials'
    `;
    
    if (existingAccount.length > 0) {
      // Update existing account
      await sql`
        UPDATE auth_accounts 
        SET extra_data = jsonb_build_object('password', ${hashedPassword})
        WHERE "userId" = ${userId} AND provider = 'credentials'
      `;
      console.log('Account password updated');
    } else {
      // Create account
      await sql`
        INSERT INTO auth_accounts ("userId", provider, "providerAccountId", extra_data)
        VALUES (${userId}, 'credentials', ${userId}, jsonb_build_object('password', ${hashedPassword}))
      `;
      console.log('Account created');
    }
    
    console.log('✅ Test user created successfully!');
    console.log('Email:', email);
    console.log('Password:', password);
    console.log('User ID:', userId);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating test user:', error);
    console.error('Error details:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

createTestUser();

