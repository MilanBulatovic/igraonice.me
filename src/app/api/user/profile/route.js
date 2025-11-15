import sql from "../../utils/sql.js";
import { requireAuth } from "@/app/api/utils/auth.js";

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

    // Log for debugging
    console.log('[Profile Update] Received data:', { 
      name, 
      email, 
      image: image ? `${image.substring(0, 50)}...` : null,
      imageType: typeof image,
      imageLength: image ? image.length : 0
    });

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
    
    console.log('[Profile Update] Update data:', { 
      ...updateData, 
      image: updateData.image ? `${updateData.image.substring(0, 50)}...` : null 
    });

    // Update user in database
    // Use conditional updates with template literals
    let result;
    
    console.log('[Profile Update] Executing SQL update for userId:', userId);
    
    // Check if updated_at column exists, if not, don't update it
    if (updateData.name !== undefined && updateData.image !== undefined) {
      console.log('[Profile Update] Updating both name and image');
      result = await sql`
        UPDATE auth_users
        SET 
          name = ${updateData.name || null},
          image = ${updateData.image || null}
        WHERE id = ${userId}
        RETURNING id, name, email, image, "emailVerified"
      `;
    } else if (updateData.name !== undefined) {
      console.log('[Profile Update] Updating only name');
      result = await sql`
        UPDATE auth_users
        SET 
          name = ${updateData.name || null}
        WHERE id = ${userId}
        RETURNING id, name, email, image, "emailVerified"
      `;
    } else if (updateData.image !== undefined) {
      const imageValue = updateData.image || null;
      console.log('[Profile Update] Updating only image:', imageValue ? `${imageValue.substring(0, 50)}...` : null);
      console.log('[Profile Update] Image value type:', typeof imageValue, 'Length:', imageValue ? imageValue.length : 0);
      
      result = await sql`
        UPDATE auth_users
        SET 
          image = ${imageValue}
        WHERE id = ${userId}
        RETURNING id, name, email, image, "emailVerified"
      `;
      
      console.log('[Profile Update] After SQL update, result[0].image:', result[0]?.image ? `${result[0].image.substring(0, 50)}...` : null);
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
    
    console.log('[Profile Update] SQL result:', result.length > 0 ? 'User found' : 'User not found');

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

