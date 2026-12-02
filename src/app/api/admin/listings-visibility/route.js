import sql from "../../utils/sql.js";
import { requireAdmin } from "../../utils/auth.js";
import { areListingsActive } from "../../utils/listingsActive.js";

// GET - Whether approved playrooms are visible on the public site
export async function GET(request) {
  try {
    const authResult = await requireAdmin(request);
    if (authResult instanceof Response) {
      return authResult;
    }

    const active = await areListingsActive();
    return Response.json(
      { active },
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error reading listings visibility:", error);
    return Response.json(
      { error: "Failed to read listings visibility", message: error.message || "Unknown error" },
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}

// PUT - Show or hide every approved playroom without changing playroom status
export async function PUT(request) {
  try {
    const authResult = await requireAdmin(request);
    if (authResult instanceof Response) {
      return authResult;
    }

    const body = await request.json();
    if (typeof body.active !== "boolean") {
      return Response.json(
        { error: "active must be a boolean" },
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    await sql`
      INSERT INTO app_settings (key, value, updated_at)
      VALUES ('listings_active', ${body.active}, CURRENT_TIMESTAMP)
      ON CONFLICT (key) DO UPDATE
      SET value = ${body.active}, updated_at = CURRENT_TIMESTAMP
    `;

    return Response.json(
      { success: true, active: body.active },
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error updating listings visibility:", error);
    return Response.json(
      { error: "Failed to update listings visibility", message: error.message || "Unknown error" },
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
