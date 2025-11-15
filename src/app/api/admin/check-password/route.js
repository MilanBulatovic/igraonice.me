import sql from "../../utils/sql.js";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return Response.json(
        { error: "Email parameter is required" },
        { status: 400 }
      );
    }

    // Get user and account
    const result = await sql`
      SELECT 
        au.id,
        au.email,
        aa.extra_data,
        aa.extra_data::text as extra_data_text,
        pg_typeof(aa.extra_data) as extra_data_type
      FROM auth_users au
      LEFT JOIN auth_accounts aa ON au.id = aa."userId" AND aa.provider = 'credentials'
      WHERE au.email = ${email}
      LIMIT 1
    `;

    if (result.length === 0) {
      return Response.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    const user = result[0];
    
    // Parse extra_data
    let parsedData = null;
    let passwordHash = null;
    
    if (user.extra_data) {
      try {
        if (typeof user.extra_data === 'string') {
          parsedData = JSON.parse(user.extra_data);
        } else {
          parsedData = user.extra_data;
        }
        passwordHash = parsedData.password || null;
      } catch (error) {
        parsedData = { error: error.message };
      }
    }

    return Response.json({
      success: true,
      user: {
        id: user.id,
        email: user.email
      },
      extra_data: {
        raw: user.extra_data,
        type: user.extra_data_type,
        text: user.extra_data_text,
        parsed: parsedData,
        hasPassword: !!passwordHash,
        passwordHashType: typeof passwordHash,
        passwordHashLength: passwordHash ? passwordHash.length : 0,
        passwordHashStart: passwordHash ? passwordHash.substring(0, 50) : null
      }
    });

  } catch (error) {
    console.error('[Check Password] Error:', error);
    return Response.json(
      { 
        error: "Failed to check password", 
        message: error.message 
      },
      { status: 500 }
    );
  }
}

