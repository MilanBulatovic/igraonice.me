import sql from "../../utils/sql.js";
import { verify } from "argon2";
import { signToken } from "../../../../utils/jwt.js";

/**
 * POST /api/auth/login
 * Login endpoint that returns JWT token in response body (not cookie)
 */
export async function POST(request) {
  try {
    const { email, password } = await request.json();
    
    if (!email || !password) {
      return Response.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Use EXACT same query structure as test-verify endpoint (which works!)
    const result = await sql`
      SELECT 
        au.id,
        au.email,
        au.name,
        au.image,
        COALESCE(au.role, 'user') as role,
        aa.extra_data
      FROM auth_users au
      LEFT JOIN auth_accounts aa ON au.id = aa."userId" AND aa.provider = 'credentials'
      WHERE au.email = ${email}
      LIMIT 1
    `;

    if (result.length === 0 || !result[0].extra_data) {
      return Response.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const user = {
      id: result[0].id,
      email: result[0].email,
      name: result[0].name,
      role: result[0].role,
      image: result[0].image
    };
    
    // Parse password from extra_data - use EXACT same logic as test-verify endpoint
    const extraData = result[0].extra_data;
    const accountPassword = typeof extraData === 'string' 
      ? JSON.parse(extraData).password 
      : extraData.password;

    if (!accountPassword) {
      return Response.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Verify password - use EXACT same approach as test-verify endpoint
    // But first ensure accountPassword is definitely a string
    if (typeof accountPassword !== 'string') {
      console.error('[Login] accountPassword is not a string:', typeof accountPassword, accountPassword);
      return Response.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }
    
    let isValid;
    try {
      // Direct call like test-verify
      isValid = await verify(accountPassword, password);
    } catch (error) {
      console.error('[Login] Password verification error:', error);
      console.error('[Login] Error details:', {
        message: error.message,
        accountPasswordType: typeof accountPassword,
        accountPasswordLength: accountPassword.length,
        accountPasswordStart: accountPassword.substring(0, 50),
        passwordType: typeof password
      });
      return Response.json(
        { error: "Login failed", message: error.message },
        { status: 401 }
      );
    }
    
    if (!isValid) {
      return Response.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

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
        image: user.image || null,
      },
    });
  } catch (error) {
    console.error('[Login] Error:', error);
    console.error('[Login] Error stack:', error.stack);
    console.error('[Login] Error name:', error.name);
    return Response.json(
      { error: "Login failed", message: error.message, details: process.env.NODE_ENV === 'development' ? error.stack : undefined },
      { status: 500 }
    );
  }
}
