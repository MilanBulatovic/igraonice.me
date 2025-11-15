import sql from "../../utils/sql.js";
import { hash } from 'argon2';
import { Pool } from '@neondatabase/serverless';
import { randomUUID } from 'crypto';

export async function POST(request) {
  try {
    // Only allow in development
    if (process.env.NODE_ENV === 'production') {
      return Response.json(
        { error: "This endpoint is disabled in production" },
        { status: 403 }
      );
    }

    const { email, password } = await request.json();
    
    if (!email || !password) {
      return Response.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Find user
    const users = await sql`
      SELECT id FROM auth_users WHERE email = ${email} LIMIT 1
    `;

    if (users.length === 0) {
      return Response.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    const userId = users[0].id;

    // Hash the password
    console.log('[Add Password] Hashing password...');
    const hashedPassword = await hash(password);
    console.log('[Add Password] Password hashed successfully');

    // Use Pool directly to avoid NULL issues
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });

    // Check if account exists
    const existingAccount = await pool.query(
      'SELECT "userId" FROM auth_accounts WHERE "userId" = $1 AND provider = $2',
      [userId, 'credentials']
    );

    // Build JSONB object manually
    const extraData = JSON.stringify({ password: hashedPassword });

    if (existingAccount.rows.length > 0) {
      // Update existing account
      await pool.query(
        `UPDATE auth_accounts 
         SET extra_data = $1::jsonb
         WHERE "userId" = $2 AND provider = 'credentials'`,
        [extraData, userId]
      );
      console.log('[Add Password] Account password updated');
    } else {
      // Create account - generate UUID for id
      const accountId = randomUUID();
      await pool.query(
        `INSERT INTO auth_accounts (id, "userId", provider, type, "providerAccountId", extra_data)
         VALUES ($1, $2, 'credentials', 'credentials', $2, $3::jsonb)`,
        [accountId, userId, extraData]
      );
      console.log('[Add Password] Account created');
    }

    return Response.json({
      success: true,
      message: 'Password added successfully',
      user: {
        id: userId,
        email
      }
    });

  } catch (error) {
    console.error('[Add Password] Error:', error);
    return Response.json(
      { error: "Failed to add password", message: error.message },
      { status: 500 }
    );
  }
}

