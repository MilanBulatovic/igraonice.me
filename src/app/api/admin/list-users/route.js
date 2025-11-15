import sql from "../../utils/sql.js";

export async function GET(request) {
  try {
    // Only allow in development
    if (process.env.NODE_ENV === 'production') {
      return Response.json(
        { error: "This endpoint is disabled in production" },
        { status: 403 }
      );
    }

    // Get all users from auth_users
    const users = await sql`
      SELECT 
        au.id,
        au.email,
        au.name,
        au.role,
        au.image,
        au."emailVerified",
        COUNT(aa."userId") as account_count
      FROM auth_users au
      LEFT JOIN auth_accounts aa ON au.id = aa."userId"
      GROUP BY au.id, au.email, au.name, au.role, au.image, au."emailVerified"
      ORDER BY au.email
    `;

    // Get accounts for each user
    const usersWithAccounts = await Promise.all(
      users.map(async (user) => {
        const accounts = await sql`
          SELECT 
            provider,
            "providerAccountId",
            CASE 
              WHEN extra_data::text LIKE '%password%' THEN 'Has password'
              ELSE 'No password'
            END as has_password
          FROM auth_accounts
          WHERE "userId" = ${user.id}
        `;

        return {
          ...user,
          accounts: accounts.map(acc => ({
            provider: acc.provider,
            hasPassword: acc.has_password === 'Has password'
          }))
        };
      })
    );

    return Response.json({
      success: true,
      count: usersWithAccounts.length,
      users: usersWithAccounts
    });

  } catch (error) {
    console.error('[List Users] Error:', error);
    return Response.json(
      { 
        error: "Failed to list users", 
        message: error.message 
      },
      { status: 500 }
    );
  }
}

