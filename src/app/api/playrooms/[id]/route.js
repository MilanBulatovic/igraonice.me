import sql from "../../utils/sql.js";
import generateSlug from "@/utils/slug.js";

export async function GET(request, { params }) {
  try {
    const { id } = params;

    // Validate ID - must be a number, not contain file extensions
    if (!id || isNaN(Number(id)) || id.includes('.')) {
      return Response.json(
        { error: "Invalid playroom ID" },
        { status: 400 }
      );
    }

    const playroomResult = await sql`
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
        ) as amenities,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object(
              'id', r.id,
              'user_id', r.user_id,
              'rating', r.rating,
              'comment', r.comment,
              'created_at', r.created_at
            )
          ) FILTER (WHERE r.id IS NOT NULL),
          '[]'::json
        ) as reviews
      FROM playrooms p
      LEFT JOIN auth_users u ON p.user_id = u.id
      LEFT JOIN playroom_images pi ON p.id = pi.playroom_id
      LEFT JOIN playroom_amenities pa ON p.id = pa.playroom_id
      LEFT JOIN reviews r ON p.id = r.playroom_id
      WHERE p.id = ${id} AND p.status = 'approved'
      GROUP BY p.id, u.name, u.email
    `;

    if (playroomResult.length === 0) {
      return Response.json({ error: "Playroom not found" }, { status: 404 });
    }

    const playroom = playroomResult[0];
    
    // Generate slug from name
    const slug = generateSlug(playroom.name);
    
    // Add slug to response
    return Response.json({
      ...playroom,
      slug: slug
    });
  } catch (error) {
    console.error("Error fetching playroom:", error);
    return Response.json(
      { error: "Failed to fetch playroom" },
      { status: 500 }
    );
  }
}

