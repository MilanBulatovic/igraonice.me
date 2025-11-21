import sql from "../../utils/sql.js";
import { requireAdmin } from "../../utils/auth.js";
import generateSlug from "@/utils/slug.js";

// GET - Get all pending playrooms (admin only)
export async function GET(request) {
  try {
    // Verify authentication and admin role from Authorization header
    const authResult = await requireAdmin(request);
    if (authResult instanceof Response) {
      return authResult;
    }
    const user = authResult;

    // Get all pending playrooms with full details
    const playrooms = await sql`
      SELECT 
        p.*,
        u.name as host_name,
        u.email as host_email,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object(
              'id', pi.id,
              'url', pi.image_url,
              'order', pi.image_order
            )
          ) FILTER (WHERE pi.id IS NOT NULL),
          '[]'::json
        ) as images,
        COALESCE(
          json_agg(
            DISTINCT pa.amenity_type
          ) FILTER (WHERE pa.amenity_type IS NOT NULL),
          '[]'::json
        ) as amenities
      FROM playrooms p
      LEFT JOIN auth_users u ON p.user_id = u.id
      LEFT JOIN playroom_images pi ON p.id = pi.playroom_id
      LEFT JOIN playroom_amenities pa ON p.id = pa.playroom_id
      WHERE p.status = 'pending'
      GROUP BY p.id, p.name, p.location, p.address, p.description, p.age_range, p.capacity, p.price, p.phone, p.coordinates_lat, p.coordinates_lng, p.rating, p.reviews_count, p.status, p.user_id, p.created_at, p.updated_at, p.google_reviews_rating, p.google_reviews_total, p.google_place_id, p.google_opening_hours, p.live_crowd, u.name, u.email
      ORDER BY p.created_at DESC
    `;

    // Add slug to each playroom
    const playroomsWithSlugs = (playrooms || []).map(playroom => ({
      ...playroom,
      slug: generateSlug(playroom.name)
    }));

    return Response.json(
      { 
        success: true, 
        playrooms: playroomsWithSlugs 
      },
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error("Error fetching pending playrooms:", error);
    return Response.json(
      { 
        error: "Failed to fetch pending playrooms",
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

