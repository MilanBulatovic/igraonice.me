import sql from "../../utils/sql.js";

/**
 * POST /api/admin/add-google-reviews-rating-total
 * Adds google_reviews_rating and google_reviews_total columns to playrooms table
 */
export async function POST(request) {
  try {
    // Add the rating column if it doesn't exist
    await sql`
      ALTER TABLE playrooms
      ADD COLUMN IF NOT EXISTS google_reviews_rating NUMERIC(3,1) DEFAULT NULL
    `;

    // Add the total reviews column if it doesn't exist
    await sql`
      ALTER TABLE playrooms
      ADD COLUMN IF NOT EXISTS google_reviews_total INTEGER DEFAULT NULL
    `;

    return Response.json({
      success: true,
      message: "google_reviews_rating and google_reviews_total columns added successfully"
    });

  } catch (error) {
    console.error("Error adding google_reviews_rating and google_reviews_total columns:", error);
    return Response.json(
      { 
        error: "Failed to add columns",
        message: error.message || "Unknown error"
      },
      { status: 500 }
    );
  }
}

