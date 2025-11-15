import sql from "../../../utils/sql.js";
import { requireAdmin } from "@/app/api/utils/auth.js";

// PUT - Update playroom status (approve/reject)
export async function PUT(request, { params }) {
  try {
    // Verify authentication and admin role from Authorization header
    const authResult = await requireAdmin(request);
    if (authResult instanceof Response) {
      return authResult;
    }
    const user = authResult;
    const { id } = params;

    // Parse request body
    const body = await request.json();
    const { status } = body;

    // Validate status
    if (!status || !['approved', 'rejected', 'pending'].includes(status)) {
      return Response.json(
        { error: "Invalid status. Must be 'approved', 'rejected', or 'pending'" },
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Update playroom status
    const result = await sql`
      UPDATE playrooms
      SET status = ${status}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
      RETURNING id, name, status
    `;

    if (result.length === 0) {
      return Response.json(
        { error: "Playroom not found" },
        { 
          status: 404,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    return Response.json(
      { 
        success: true, 
        playroom: result[0] 
      },
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error("Error updating playroom status:", error);
    return Response.json(
      { 
        error: "Failed to update playroom status",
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

