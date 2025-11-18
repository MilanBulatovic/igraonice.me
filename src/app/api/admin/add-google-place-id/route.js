import sql from "../../utils/sql.js";

/**
 * POST /api/admin/add-google-place-id
 * Adds google_place_id column to playrooms table
 */
export async function POST(request) {
  try {
    await sql`
      ALTER TABLE playrooms
      ADD COLUMN IF NOT EXISTS google_place_id TEXT DEFAULT NULL
    `;

    return Response.json({
      success: true,
      message: "google_place_id column added successfully"
    });

  } catch (error) {
    console.error("Error adding google_place_id column:", error);
    return Response.json(
      { 
        error: "Failed to add google_place_id column",
        message: error.message || "Unknown error"
      },
      { status: 500 }
    );
  }
}

