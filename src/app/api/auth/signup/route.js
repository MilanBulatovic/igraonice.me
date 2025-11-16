import sql from "../../utils/sql.js";
import { hash } from "argon2";
import { signToken } from "../../../../utils/jwt.js";
import { randomUUID } from 'crypto';
import { Pool } from '@neondatabase/serverless';

/**
 * POST /api/auth/signup
 * Signup endpoint that creates a new user and returns JWT token
 * Uses EXACT same approach as create-test-user endpoint (which works!)
 */
export async function POST(request) {
  try {
    const { email, password, name } = await request.json();
    
    if (!email || !password) {
      return Response.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return Response.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Validate password length
    if (password.length < 6) {
      return Response.json(
        { error: "Password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await sql`
      SELECT id FROM auth_users WHERE email = ${email} LIMIT 1
    `;

    if (existingUser.length > 0) {
      return Response.json(
        { error: "User with this email already exists" },
        { status: 409 }
      );
    }

    // Hash the password - use EXACT same approach as create-test-user
    const hashedPassword = await hash(password);
    
    // Generate UUID for user ID
    const userId = randomUUID();
    
    // Create user - use EXACT same structure as create-test-user (Pool + explicit nulls)
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    const insertUserSql = `
      INSERT INTO auth_users (id, name, email, "emailVerified", image)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, name, email, "emailVerified", image
    `;
    const insertUserResult = await pool.query(insertUserSql, [
      userId,
      name || null,
      email || null,
      null,
      null
    ]);
    
    // Update role to 'user' (default) - use Pool like add-password
    await pool.query(
      `UPDATE auth_users SET role = $1 WHERE id = $2`,
      ['user', userId]
    );
    
    // Create account - use EXACT same approach as add-password endpoint (Pool with id and type)
    const accountId = randomUUID();
    const extraData = JSON.stringify({ password: hashedPassword });
    const insertAccountSql = `
      INSERT INTO auth_accounts (id, "userId", provider, type, "providerAccountId", extra_data)
      VALUES ($1, $2, 'credentials', 'credentials', $2, $3::jsonb)
    `;
    await pool.query(insertAccountSql, [accountId, userId, extraData]);
    
    // Fetch user with role for response
    const userResult = await sql`
      SELECT 
        id,
        email,
        name,
        image,
        COALESCE(role, 'user') as role
      FROM auth_users
      WHERE id = ${userId}
      LIMIT 1
    `;

    if (userResult.length === 0) {
      return Response.json(
        { error: "Failed to create user" },
        { status: 500 }
      );
    }

    const user = {
      id: userResult[0].id,
      email: userResult[0].email,
      name: userResult[0].name,
      role: userResult[0].role,
      image: userResult[0].image || null,
    };

    // Generate JWT token
    const token = await signToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    // Return token and user data
    return Response.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        image: user.image,
      },
    });
  } catch (error) {
    console.error('[Signup] Error:', error);
    console.error('[Signup] Error stack:', error.stack);
    console.error('[Signup] Error name:', error.name);
    console.error('[Signup] Error message:', error.message);
    
    // Check for unique constraint violation (duplicate email)
    if (error.message && error.message.includes('unique constraint')) {
      return Response.json(
        { error: "User with this email already exists" },
        { status: 409 }
      );
    }
    
    return Response.json(
      { 
        error: "Signup failed", 
        message: error.message,
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined 
      },
      { status: 500 }
    );
  }
}

