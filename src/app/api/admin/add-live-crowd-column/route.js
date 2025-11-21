import sql from "../../utils/sql.js";

export async function POST(request) {
  try {
    // Add live_crowd column to playrooms table
    await sql`
      ALTER TABLE playrooms
      ADD COLUMN IF NOT EXISTS live_crowd JSONB DEFAULT NULL
    `;

    // Add index for efficient queries on live_crowd status
    // Using jsonb_path_ops for better performance with JSONB queries
    await sql`
      CREATE INDEX IF NOT EXISTS idx_playrooms_live_crowd_status 
      ON playrooms USING GIN (live_crowd jsonb_path_ops)
    `;

    return Response.json({
      success: true,
      message: "live_crowd column added successfully"
    });

  } catch (error) {
    console.error("Error adding live_crowd column:", error);
    return Response.json(
      { 
        error: "Failed to add live_crowd column",
        message: error.message || "Unknown error"
      },
      { status: 500 }
    );
  }
}

