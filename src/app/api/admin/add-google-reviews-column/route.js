import sql from "../../utils/sql.js";

/**
 * POST /api/admin/add-google-reviews-column
 * Adds google_reviews column to playrooms table
 */
export async function POST(request) {
  try {
    // Add the column if it doesn't exist
    await sql`
      ALTER TABLE playrooms
      ADD COLUMN IF NOT EXISTS google_reviews JSONB DEFAULT '[]'::jsonb
    `;

    // Create GIN index for efficient JSONB queries
    await sql`
      CREATE INDEX IF NOT EXISTS idx_playrooms_google_reviews 
      ON playrooms USING GIN (google_reviews)
    `;

    return Response.json({
      success: true,
      message: "google_reviews column added successfully"
    });

  } catch (error) {
    console.error("Error adding google_reviews column:", error);
    return Response.json(
      { 
        error: "Failed to add google_reviews column",
        message: error.message || "Unknown error"
      },
      { status: 500 }
    );
  }
}

