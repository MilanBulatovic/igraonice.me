import sql from "../utils/sql.js";

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, subject, message, submissionType } = body;

    if (!name || !email || !subject) {
      return Response.json(
        { error: "Name, email, and subject are required" },
        { status: 400 }
      );
    }

    const result = await sql`
      INSERT INTO contact_submissions (
        name, email, subject, message, submission_type
      )
      VALUES (
        ${name}, ${email}, ${subject}, ${message || null}, ${submissionType || 'listing_request'}
      )
      RETURNING *
    `;

    return Response.json(
      { success: true, submission: result[0] },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating contact submission:", error);
    return Response.json(
      { 
        error: "Failed to create contact submission",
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

