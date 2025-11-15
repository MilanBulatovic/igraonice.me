import sql from "../../utils/sql.js";
import { verify, hash } from 'argon2';

export async function POST(request) {
  try {
    const { email, password } = await request.json();
    
    if (!email || !password) {
      return Response.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Get account
    const result = await sql`
      SELECT 
        aa.extra_data
      FROM auth_users au
      LEFT JOIN auth_accounts aa ON au.id = aa."userId" AND aa.provider = 'credentials'
      WHERE au.email = ${email}
      LIMIT 1
    `;

    if (result.length === 0 || !result[0].extra_data) {
      return Response.json(
        { error: "User or account not found" },
        { status: 404 }
      );
    }

    const extraData = result[0].extra_data;
    const accountPassword = typeof extraData === 'string' 
      ? JSON.parse(extraData).password 
      : extraData.password;

    if (!accountPassword) {
      return Response.json(
        { error: "No password found" },
        { status: 404 }
      );
    }

    // Test 1: Verify with existing hash
    let verifyResult1;
    try {
      verifyResult1 = await verify(accountPassword, password);
    } catch (error) {
      verifyResult1 = { error: error.message };
    }

    // Test 2: Create new hash and verify
    const newHash = await hash(password);
    let verifyResult2;
    try {
      verifyResult2 = await verify(newHash, password);
    } catch (error) {
      verifyResult2 = { error: error.message };
    }

    return Response.json({
      success: true,
      tests: {
        existingHash: {
          hash: accountPassword.substring(0, 50) + '...',
          hashLength: accountPassword.length,
          hashType: typeof accountPassword,
          verifyResult: verifyResult1
        },
        newHash: {
          hash: newHash.substring(0, 50) + '...',
          hashLength: newHash.length,
          verifyResult: verifyResult2
        }
      }
    });

  } catch (error) {
    console.error('[Test Verify] Error:', error);
    return Response.json(
      { 
        error: "Failed to test verify", 
        message: error.message,
        stack: error.stack
      },
      { status: 500 }
    );
  }
}

