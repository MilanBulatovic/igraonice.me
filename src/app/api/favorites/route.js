import sql from "../utils/sql.js";
import { requireAuth } from "../utils/auth.js";
import generateSlug from "@/utils/slug.js";

// GET - Get all favorites for the current user
export async function GET(request) {
  try {
    // Verify authentication from Authorization header
    const authResult = await requireAuth(request);
    
    // Check if requireAuth returned a Response (error)
    if (authResult instanceof Response) {
      return authResult;
    }
    
    const user = authResult;
    const userId = user.id;

    // Get all favorites for the user with all playroom data
    const favorites = await sql`
      SELECT 
        f.id,
        f.playroom_id,
        f.created_at,
        p.id as playroom_id_full,
        p.name,
        p.location,
        p.neighborhood,
        p.address,
        p.price,
        p.rating,
        p.reviews_count,
        p.google_reviews_rating,
        p.google_reviews_total,
        p.google_place_id,
        p.google_opening_hours,
        p.live_crowd,
        p.status,
        p.age_range,
        p.capacity,
        p.description,
        p.coordinates_lat,
        p.coordinates_lng,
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
      FROM favorites f
      INNER JOIN playrooms p ON f.playroom_id = p.id
      LEFT JOIN playroom_images pi ON p.id = pi.playroom_id
      LEFT JOIN playroom_amenities pa ON p.id = pa.playroom_id
      WHERE f.user_id = ${userId}
      GROUP BY f.id, f.playroom_id, f.created_at, p.id, p.name, p.location, p.neighborhood, p.address, p.price, p.rating, p.reviews_count, p.google_reviews_rating, p.google_reviews_total, p.google_place_id, p.google_opening_hours, p.live_crowd, p.status, p.age_range, p.capacity, p.description, p.coordinates_lat, p.coordinates_lng
      ORDER BY f.created_at DESC
    `;

    // Add slug to each favorite playroom
    const favoritesWithSlugs = favorites.map(fav => ({
      ...fav,
      slug: generateSlug(fav.name)
    }));
    
    return Response.json({ favorites: favoritesWithSlugs }, { 
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error("Error fetching favorites:", error);
    return Response.json(
      { 
        error: "Failed to fetch favorites",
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

// POST - Add a favorite
export async function POST(request) {
  try {
    // Verify authentication from Authorization header
    const authResult = await requireAuth(request);
    if (authResult instanceof Response) {
      return authResult;
    }
    const user = authResult;
    const userId = user.id;

    // Parse body with error handling
    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      console.error("Error parsing request body:", parseError);
      return Response.json(
        { 
          error: "Invalid request body",
          message: "Request body must be valid JSON"
        },
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    const { playroomId } = body;

    if (!playroomId) {
      return Response.json(
        { error: "Playroom ID is required" },
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Convert to integer if needed
    const playroomIdNum = typeof playroomId === 'string' ? parseInt(playroomId, 10) : playroomId;
    
    if (isNaN(playroomIdNum) || playroomIdNum <= 0) {
      return Response.json(
        { error: "Invalid playroom ID" },
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Check if playroom exists (allow any status for favorites)
    let playroom;
    try {
      playroom = await sql`
        SELECT id, status FROM playrooms WHERE id = ${playroomIdNum}
      `;
    } catch (queryError) {
      console.error('[Favorites POST] Error querying playroom:', queryError);
      return Response.json(
        { 
          error: "Database error checking playroom",
          message: queryError.message || "Unknown error",
          details: process.env.NODE_ENV === 'development' ? queryError.stack : undefined
        },
        { 
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    if (playroom.length === 0) {
      console.error('[Favorites POST] Playroom not found:', { playroomId: playroomIdNum, userId });
      return Response.json(
        { 
          error: "Playroom not found",
          message: `Playroom with ID ${playroomIdNum} does not exist`,
          playroomId: playroomIdNum
        },
        { 
          status: 404,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Allow favorites for any playroom status (approved, pending, etc.)
    // This allows users to save playrooms they're interested in even if not yet approved

    // Check if already favorited before inserting
    const existingFavorite = await sql`
      SELECT id FROM favorites 
      WHERE user_id = ${userId} AND playroom_id = ${playroomIdNum}
      LIMIT 1
    `;

    if (existingFavorite.length > 0) {
      // Already favorited
      return Response.json(
        { 
          message: "Already in favorites", 
          favorite: existingFavorite[0],
          success: true
        },
        { 
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Insert favorite
    let result;
    try {
      result = await sql`
        INSERT INTO favorites (user_id, playroom_id)
        VALUES (${userId}, ${playroomIdNum})
        RETURNING *
      `;
    } catch (dbError) {
      console.error("Database error inserting favorite:", dbError);
      // Check if it's a unique constraint violation (race condition)
      if (dbError.code === '23505' || dbError.message?.includes('duplicate') || dbError.message?.includes('unique')) {
        // Already favorited (race condition - another request added it)
        const existing = await sql`
          SELECT * FROM favorites 
          WHERE user_id = ${userId} AND playroom_id = ${playroomIdNum}
          LIMIT 1
        `;
        return Response.json(
          { 
            message: "Already in favorites", 
            favorite: existing[0] || null,
            success: true
          },
          { 
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          }
        );
      }
      throw dbError; // Re-throw if it's a different error
    }

    return Response.json(
      { 
        success: true, 
        favorite: result[0],
        message: "Added to favorites"
      },
      { 
        status: 201,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error("Error adding favorite:", error);
    return Response.json(
      { 
        error: "Failed to add favorite",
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

// DELETE - Remove a favorite
export async function DELETE(request) {
  try {
    // Verify authentication from Authorization header
    const authResult = await requireAuth(request);
    if (authResult instanceof Response) {
      return authResult;
    }
    const user = authResult;
    const userId = user.id;

    const { searchParams } = new URL(request.url);
    const playroomId = searchParams.get('playroomId');

    if (!playroomId) {
      return Response.json(
        { error: "Playroom ID is required" },
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Delete favorite
    const pid = parseInt(String(playroomId), 10);
    if (Number.isNaN(pid) || pid <= 0) {
      return Response.json({ error: "Invalid playroom ID" }, { status: 400 });
    }

    const result = await sql`
      DELETE FROM favorites
      WHERE user_id = ${userId} AND playroom_id = ${pid}
      RETURNING *
    `;

    // Idempotentno: već uklonjeno = i dalje uspeh (klijent može ponoviti zahtev)
    if (result.length === 0) {
      return Response.json(
        { success: true, message: "Already removed", removed: false },
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    return Response.json(
      { success: true, message: "Removed from favorites", removed: true },
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error removing favorite:", error);
    return Response.json(
      { 
        error: "Failed to remove favorite",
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

