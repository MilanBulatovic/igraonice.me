import sql from "../../../utils/sql.js";
import { requirePlayroomOwner } from "../../../utils/auth.js";

/**
 * GET - Fetch live crowd status for a playroom
 * Public endpoint - no authentication required
 */
export async function GET(request, { params }) {
  try {
    const { id } = params;

    // Validate ID
    if (!id || isNaN(Number(id)) || id.includes('.')) {
      return Response.json(
        { error: "Invalid playroom ID" },
        { status: 400 }
      );
    }

    const playroomResult = await sql`
      SELECT 
        id,
        name,
        live_crowd
      FROM playrooms
      WHERE id = ${id} AND status = 'approved'
      LIMIT 1
    `;

    if (playroomResult.length === 0) {
      return Response.json(
        { error: "Playroom not found" },
        { status: 404 }
      );
    }

    const playroom = playroomResult[0];

    return Response.json({
      playroom_id: playroom.id,
      playroom_name: playroom.name,
      live_crowd: playroom.live_crowd || null
    });
  } catch (error) {
    console.error("Error fetching live crowd status:", error);
    return Response.json(
      { 
        error: "Failed to fetch live crowd status",
        message: error.message || "Unknown error"
      },
      { status: 500 }
    );
  }
}

/**
 * PUT - Update live crowd status for a playroom
 * Requires authentication and playroom ownership
 */
export async function PUT(request, { params }) {
  try {
    const { id } = params;

    // Validate ID
    if (!id || isNaN(Number(id)) || id.includes('.')) {
      return Response.json(
        { error: "Invalid playroom ID" },
        { status: 400 }
      );
    }

    // Verify authentication and ownership
    const authResult = await requirePlayroomOwner(request, Number(id));
    if (authResult instanceof Response) {
      return authResult;
    }

    // Parse request body
    const body = await request.json();
    const { status } = body;

    // Validate status
    const validStatuses = ['green', 'yellow', 'red', 'unknown'];
    if (!status || !validStatuses.includes(status)) {
      return Response.json(
        { 
          error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` 
        },
        { status: 400 }
      );
    }

    // Generate timestamp in ISO format
    const updatedAt = new Date().toISOString();

    // Update playroom live_crowd using jsonb_build_object for cleaner SQL
    const result = await sql`
      UPDATE playrooms
      SET 
        live_crowd = jsonb_build_object(
          'status', ${status}::text,
          'updated_at', ${updatedAt}::text
        ),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
      RETURNING id, name, live_crowd
    `;

    if (result.length === 0) {
      return Response.json(
        { error: "Playroom not found" },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      playroom: {
        id: result[0].id,
        name: result[0].name,
        live_crowd: result[0].live_crowd || null
      }
    });
  } catch (error) {
    console.error("Error updating live crowd status:", error);
    return Response.json(
      { 
        error: "Failed to update live crowd status",
        message: error.message || "Unknown error"
      },
      { status: 500 }
    );
  }
}

