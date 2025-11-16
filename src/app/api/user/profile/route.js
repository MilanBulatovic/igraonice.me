import sql from "../../utils/sql.js";
import { requireAuth } from "../../utils/auth.js";

export async function PUT(request) {
  try {
    // Verify authentication from Authorization header
    const authResult = await requireAuth(request);
    if (authResult instanceof Response) {
      return authResult;
    }
    const user = authResult;
    const userId = user.id;

    // Parse body after token validation
    const body = await request.json();
    const { name, email, image } = body;

    // Validate that user is not trying to change email (email should be immutable)
    // We'll only update name and image
    const updateData = {};
    if (name !== undefined) {
      updateData.name = name;
    }
    if (image !== undefined) {
      // Only set image if it's a non-empty string
      if (typeof image === 'string' && image.trim() !== '') {
        updateData.image = image;
      } else if (image === null || image === '') {
        // Explicitly set to null if empty string or null
        updateData.image = null;
      }
    }

    // Update user in database
    // Use conditional updates with template literals
    let result;
    
    // Check if updated_at column exists, if not, don't update it
    if (updateData.name !== undefined && updateData.image !== undefined) {
      result = await sql`
        UPDATE auth_users
        SET 
          name = ${updateData.name || null},
          image = ${updateData.image || null}
        WHERE id = ${userId}
        RETURNING id, name, email, image, "emailVerified"
      `;
    } else if (updateData.name !== undefined) {
      result = await sql`
        UPDATE auth_users
        SET 
          name = ${updateData.name || null}
        WHERE id = ${userId}
        RETURNING id, name, email, image, "emailVerified"
      `;
    } else if (updateData.image !== undefined) {
      const imageValue = updateData.image || null;
      
      result = await sql`
        UPDATE auth_users
        SET 
          image = ${imageValue}
        WHERE id = ${userId}
        RETURNING id, name, email, image, "emailVerified"
      `;
    } else {
      return Response.json(
        { error: "No fields to update" },
        { 
          status: 400,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
    }

    if (result.length === 0) {
      return Response.json(
        { error: "User not found" },
        { 
          status: 404,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
    }

    return Response.json(
      { 
        success: true, 
        user: result[0] 
      },
      { 
        status: 200,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
  } catch (error) {
    console.error("Error updating user profile:", error);
    return Response.json(
      { 
        error: "Failed to update profile",
        message: error.message || "Unknown error",
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { 
        status: 500,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
  }
}

export async function GET(request) {
  try {
    // Verify authentication from Authorization header
    const authResult = await requireAuth(request);
    if (authResult instanceof Response) {
      return authResult;
    }
    const user = authResult;
    const userId = user.id;

    // Get user from database (including role)
    const result = await sql`
      SELECT 
        au.id, 
        au.name, 
        au.email, 
        au.image, 
        au."emailVerified",
        COALESCE(au.role, 'user') as role
      FROM auth_users au
      WHERE au.id = ${userId}
    `;

    if (result.length === 0) {
      return Response.json(
        { error: "User not found" },
        { 
          status: 404,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
    }

    return Response.json(
      { 
        success: true, 
        user: result[0] 
      },
      { 
        status: 200,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return Response.json(
      { 
        error: "Failed to fetch profile",
        message: error.message || "Unknown error",
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { 
        status: 500,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
  }
}

