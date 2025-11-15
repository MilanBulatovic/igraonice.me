import sql from "../../utils/sql.js";
import { getToken } from '@auth/core/jwt';

// GET - Find all playroom images with blob URLs
export async function GET(request) {
  try {
    // Get token to verify user is authenticated
    const token = await getToken({
      req: request,
      secret: process.env.AUTH_SECRET,
      secureCookie: process.env.AUTH_URL?.startsWith('https') || false,
    });
    
    if (!token || !token.sub) {
      return Response.json(
        { error: "Unauthorized" },
        { 
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    const userId = token.sub;

    // Check if user is admin
    const userResult = await sql`
      SELECT COALESCE(au.role, 'user') as role
      FROM auth_users au
      WHERE au.id = ${userId}
    `;

    if (userResult.length === 0 || userResult[0].role !== 'admin') {
      return Response.json(
        { error: "Forbidden - Admin access required" },
        { 
          status: 403,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Find all images with blob URLs
    const blobImages = await sql`
      SELECT 
        pi.id,
        pi.playroom_id,
        pi.image_url,
        pi.image_order,
        p.name as playroom_name,
        p.status as playroom_status
      FROM playroom_images pi
      JOIN playrooms p ON pi.playroom_id = p.id
      WHERE pi.image_url LIKE 'blob:%'
      ORDER BY pi.playroom_id, pi.image_order
    `;

    return Response.json(
      { 
        success: true, 
        count: blobImages.length,
        images: blobImages || []
      },
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error("Error finding blob URLs:", error);
    return Response.json(
      { 
        error: "Failed to find blob URLs",
        message: error.message || "Unknown error",
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

// DELETE - Remove images with blob URLs (admin only)
export async function DELETE(request) {
  try {
    // Get token to verify user is authenticated
    const token = await getToken({
      req: request,
      secret: process.env.AUTH_SECRET,
      secureCookie: process.env.AUTH_URL?.startsWith('https') || false,
    });
    
    if (!token || !token.sub) {
      return Response.json(
        { error: "Unauthorized" },
        { 
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    const userId = token.sub;

    // Check if user is admin
    const userResult = await sql`
      SELECT COALESCE(au.role, 'user') as role
      FROM auth_users au
      WHERE au.id = ${userId}
    `;

    if (userResult.length === 0 || userResult[0].role !== 'admin') {
      return Response.json(
        { error: "Forbidden - Admin access required" },
        { 
          status: 403,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Delete all images with blob URLs
    const result = await sql`
      DELETE FROM playroom_images
      WHERE image_url LIKE 'blob:%'
      RETURNING id, playroom_id, image_url
    `;

    return Response.json(
      { 
        success: true, 
        deleted: result.length,
        deletedImages: result
      },
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error("Error deleting blob URLs:", error);
    return Response.json(
      { 
        error: "Failed to delete blob URLs",
        message: error.message || "Unknown error",
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

