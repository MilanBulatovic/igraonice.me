import sql from "../../utils/sql.js";
import { hash } from 'argon2';
import { randomUUID } from 'crypto';
import { Pool } from '@neondatabase/serverless';

export async function POST(request) {
  try {
    const { email, password, name, role } = await request.json();
    
    if (!email || !password) {
      return Response.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }
    
    // Hash the password
    const hashedPassword = await hash(password);
    
    // Check if user already exists
    const existingUser = await sql`
      SELECT id FROM auth_users WHERE email = ${email}
    `;
    
    let userId;
    
    if (existingUser.length > 0) {
      userId = existingUser[0].id;
    } else {
      // Create user - use same structure as adapter
      const userName = name || 'Test User';
      const userRole = role || 'user';
      
      // Generate UUID for user ID
      userId = randomUUID();
      
      // Use Pool directly like adapter does to avoid NULL issues with template literals
      const pool = new Pool({ connectionString: process.env.DATABASE_URL });
      const insertSql = `
        INSERT INTO auth_users (id, name, email, "emailVerified", image)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, name, email, "emailVerified", image
      `;
      await pool.query(insertSql, [
        userId,
        userName || null,
        email || null,
        null,
        null
      ]);
      
      // Update role if provided
      if (userRole && userRole !== 'user') {
        await sql`
          UPDATE auth_users 
          SET role = ${userRole}
          WHERE id = ${userId}
        `;
      }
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
    } else {
      // Create account
      await sql`
        INSERT INTO auth_accounts ("userId", provider, "providerAccountId", extra_data)
        VALUES (${userId}, 'credentials', ${userId}, jsonb_build_object('password', ${hashedPassword}))
      `;
    }
    
    return Response.json({
      success: true,
      message: 'Test user created successfully',
      user: {
        id: userId,
        email,
        name: name || 'Test User',
        role: role || 'user'
      }
    });
    
  } catch (error) {
    console.error('[Create Test User] Error:', error);
    return Response.json(
      { error: "Failed to create test user", message: error.message },
      { status: 500 }
    );
  }
}

