import sql from "../utils/sql.js";
import generateSlug from "@/utils/slug.js";
import { areListingsActive } from "../utils/listingsActive.js";
import { sendMail } from "../utils/mail.js";

const PENDING_PLAYROOM_EMAIL = "tester.milan@proton.me";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function notifyPendingPlayroom({ playroom, hostName, hostEmail }) {
  const name = playroom.name || "";
  const location = playroom.location || "";
  const address = playroom.address || "";
  const phone = playroom.phone || "";
  const ownerName = hostName || "";
  const ownerEmail = hostEmail || "";
  const adminUrl = "https://igraonice.me/account/admin";

  const text = `
Nova igraonica čeka odobrenje.

Ime: ${name}
Grad: ${location}
Adresa: ${address}
Telefon: ${phone}
Vlasnik: ${ownerName || "Nepoznato"}
Email vlasnika: ${ownerEmail || "Nema"}

Pregled: ${adminUrl}
  `.trim();

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Nova igraonica čeka odobrenje</h2>
      <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
        <p><strong>Ime:</strong> ${escapeHtml(name)}</p>
        <p><strong>Grad:</strong> ${escapeHtml(location)}</p>
        <p><strong>Adresa:</strong> ${escapeHtml(address)}</p>
        <p><strong>Telefon:</strong> ${escapeHtml(phone)}</p>
        <p><strong>Vlasnik:</strong> ${escapeHtml(ownerName || "Nepoznato")}</p>
        <p><strong>Email vlasnika:</strong> ${ownerEmail ? `<a href="mailto:${escapeHtml(ownerEmail)}">${escapeHtml(ownerEmail)}</a>` : "Nema"}</p>
      </div>
      <p><a href="${adminUrl}">Otvori admin panel</a></p>
    </div>
  `;

  return sendMail({
    to: PENDING_PLAYROOM_EMAIL,
    subject: `Nova igraonica čeka odobrenje: ${name}`,
    text,
    html,
    replyTo: ownerEmail || undefined,
  });
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status");
    const location = searchParams.get("location");
    const neighborhood = searchParams.get("neighborhood"); // Neighborhood filter
    const search = searchParams.get("search"); // Search term for name, address, location
    const hasCoordinates = searchParams.get("hasCoordinates") === "true"; // Filter for playrooms with coordinates
    const includeTotal = searchParams.get("includeTotal") === "true"; // Return { data, total } instead of a bare array
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");

    // Support multiple statuses: "approved", "pending", "all", or comma-separated list
    let statuses;
    if (!statusParam || statusParam === "all") {
      // Show all statuses except rejected
      statuses = ['approved', 'pending'];
    } else if (statusParam.includes(',')) {
      // Multiple statuses: "approved,pending"
      statuses = statusParam.split(',').map(s => s.trim()).filter(Boolean);
    } else {
      // Single status
      statuses = [statusParam];
    }

    if (!(await areListingsActive())) {
      if (includeTotal) {
        return Response.json({ data: [], total: 0 });
      }
      return Response.json([]);
    }

    // Build WHERE conditions - create complete query for each case
    // We need to handle all combinations: location, neighborhood, search
    let query;
    let countQuery;
    
    // Use CTE to apply LIMIT before GROUP BY to ensure correct pagination
    // Case 1: location + neighborhood + search
    if (location && location !== "all" && neighborhood && neighborhood !== "all" && search && search.trim()) {
      const searchTerm = `%${search.trim()}%`;
      if (hasCoordinates) {
        query = sql`
          WITH paginated_playrooms AS (
            SELECT p.*
            FROM playrooms p
            WHERE p.status = ANY(${statuses}) 
              AND (p.location = ${location} OR p.location = ${location + ', Montenegro'} OR p.location LIKE ${location + ',%'})
              AND TRIM(p.neighborhood) ILIKE TRIM(${neighborhood})
              AND (
                p.name ILIKE ${searchTerm} OR 
                p.address ILIKE ${searchTerm} OR 
                p.location ILIKE ${searchTerm}
              )
              AND p.coordinates_lat IS NOT NULL AND p.coordinates_lng IS NOT NULL
            ORDER BY p.created_at DESC
            LIMIT ${limit} OFFSET ${offset}
          )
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
          FROM paginated_playrooms p
          LEFT JOIN auth_users u ON p.user_id = u.id
          LEFT JOIN playroom_images pi ON p.id = pi.playroom_id
          LEFT JOIN playroom_amenities pa ON p.id = pa.playroom_id
          GROUP BY p.id, p.name, p.location, p.address, p.neighborhood, p.description, p.age_range, p.capacity, p.price, p.phone, p.coordinates_lat, p.coordinates_lng, p.rating, p.reviews_count, p.status, p.user_id, p.created_at, p.updated_at, p.instagram_url, p.facebook_url, p.google_reviews, p.google_reviews_rating, p.google_reviews_total, p.google_place_id, p.google_opening_hours, p.live_crowd, u.name, u.email
          ORDER BY p.created_at DESC
        `;
        if (includeTotal) {
          countQuery = sql`
            SELECT COUNT(*)::int AS total
            FROM playrooms p
            WHERE p.status = ANY(${statuses}) 
              AND (p.location = ${location} OR p.location = ${location + ', Montenegro'} OR p.location LIKE ${location + ',%'})
              AND TRIM(p.neighborhood) ILIKE TRIM(${neighborhood})
              AND (
                p.name ILIKE ${searchTerm} OR 
                p.address ILIKE ${searchTerm} OR 
                p.location ILIKE ${searchTerm}
              )
              AND p.coordinates_lat IS NOT NULL AND p.coordinates_lng IS NOT NULL
          `;
        }
      } else {
        query = sql`
          WITH paginated_playrooms AS (
            SELECT p.*
            FROM playrooms p
            WHERE p.status = ANY(${statuses}) 
              AND (p.location = ${location} OR p.location = ${location + ', Montenegro'} OR p.location LIKE ${location + ',%'})
              AND TRIM(p.neighborhood) ILIKE TRIM(${neighborhood})
              AND (
                p.name ILIKE ${searchTerm} OR 
                p.address ILIKE ${searchTerm} OR 
                p.location ILIKE ${searchTerm}
              )
            ORDER BY p.created_at DESC
            LIMIT ${limit} OFFSET ${offset}
          )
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
          FROM paginated_playrooms p
          LEFT JOIN auth_users u ON p.user_id = u.id
          LEFT JOIN playroom_images pi ON p.id = pi.playroom_id
          LEFT JOIN playroom_amenities pa ON p.id = pa.playroom_id
          GROUP BY p.id, p.name, p.location, p.address, p.neighborhood, p.description, p.age_range, p.capacity, p.price, p.phone, p.coordinates_lat, p.coordinates_lng, p.rating, p.reviews_count, p.status, p.user_id, p.created_at, p.updated_at, p.instagram_url, p.facebook_url, p.google_reviews, p.google_reviews_rating, p.google_reviews_total, p.google_place_id, p.google_opening_hours, p.live_crowd, u.name, u.email
          ORDER BY p.created_at DESC
        `;
        if (includeTotal) {
          countQuery = sql`
            SELECT COUNT(*)::int AS total
            FROM playrooms p
            WHERE p.status = ANY(${statuses}) 
              AND (p.location = ${location} OR p.location = ${location + ', Montenegro'} OR p.location LIKE ${location + ',%'})
              AND TRIM(p.neighborhood) ILIKE TRIM(${neighborhood})
              AND (
                p.name ILIKE ${searchTerm} OR 
                p.address ILIKE ${searchTerm} OR 
                p.location ILIKE ${searchTerm}
              )
          `;
        }
      }
    } 
    // Case 2: location + neighborhood (no search)
    else if (location && location !== "all" && neighborhood && neighborhood !== "all") {
      const neighborhoodTerm = `%${neighborhood}%`;
      if (hasCoordinates) {
        query = sql`
          WITH paginated_playrooms AS (
            SELECT p.*
            FROM playrooms p
            WHERE p.status = ANY(${statuses}) 
              AND (p.location = ${location} OR p.location = ${location + ', Montenegro'} OR p.location LIKE ${location + ',%'})
              AND TRIM(p.neighborhood) ILIKE TRIM(${neighborhood})
              AND p.coordinates_lat IS NOT NULL AND p.coordinates_lng IS NOT NULL
            ORDER BY p.created_at DESC
            LIMIT ${limit} OFFSET ${offset}
          )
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
          FROM paginated_playrooms p
          LEFT JOIN auth_users u ON p.user_id = u.id
          LEFT JOIN playroom_images pi ON p.id = pi.playroom_id
          LEFT JOIN playroom_amenities pa ON p.id = pa.playroom_id
          GROUP BY p.id, p.name, p.location, p.address, p.neighborhood, p.description, p.age_range, p.capacity, p.price, p.phone, p.coordinates_lat, p.coordinates_lng, p.rating, p.reviews_count, p.status, p.user_id, p.created_at, p.updated_at, p.instagram_url, p.facebook_url, p.google_reviews, p.google_reviews_rating, p.google_reviews_total, p.google_place_id, p.google_opening_hours, p.live_crowd, u.name, u.email
          ORDER BY p.created_at DESC
        `;
        if (includeTotal) {
          countQuery = sql`
            SELECT COUNT(*)::int AS total
            FROM playrooms p
            WHERE p.status = ANY(${statuses}) 
              AND (p.location = ${location} OR p.location = ${location + ', Montenegro'} OR p.location LIKE ${location + ',%'})
              AND TRIM(p.neighborhood) ILIKE TRIM(${neighborhood})
              AND p.coordinates_lat IS NOT NULL AND p.coordinates_lng IS NOT NULL
          `;
        }
      } else {
        query = sql`
          WITH paginated_playrooms AS (
            SELECT p.*
            FROM playrooms p
            WHERE p.status = ANY(${statuses}) 
              AND (p.location = ${location} OR p.location = ${location + ', Montenegro'} OR p.location LIKE ${location + ',%'})
              AND TRIM(p.neighborhood) ILIKE TRIM(${neighborhood})
            ORDER BY p.created_at DESC
            LIMIT ${limit} OFFSET ${offset}
          )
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
          FROM paginated_playrooms p
          LEFT JOIN auth_users u ON p.user_id = u.id
          LEFT JOIN playroom_images pi ON p.id = pi.playroom_id
          LEFT JOIN playroom_amenities pa ON p.id = pa.playroom_id
          GROUP BY p.id, p.name, p.location, p.address, p.neighborhood, p.description, p.age_range, p.capacity, p.price, p.phone, p.coordinates_lat, p.coordinates_lng, p.rating, p.reviews_count, p.status, p.user_id, p.created_at, p.updated_at, p.instagram_url, p.facebook_url, p.google_reviews, p.google_reviews_rating, p.google_reviews_total, p.google_place_id, p.google_opening_hours, p.live_crowd, u.name, u.email
          ORDER BY p.created_at DESC
        `;
        if (includeTotal) {
          countQuery = sql`
            SELECT COUNT(*)::int AS total
            FROM playrooms p
            WHERE p.status = ANY(${statuses}) 
              AND (p.location = ${location} OR p.location = ${location + ', Montenegro'} OR p.location LIKE ${location + ',%'})
              AND TRIM(p.neighborhood) ILIKE TRIM(${neighborhood})
          `;
        }
      }
    }
    // Case 3: location + search (no neighborhood)
    else if (location && location !== "all" && search && search.trim()) {
      // Both location and search filters
      const searchTerm = `%${search.trim()}%`;
      if (hasCoordinates) {
        query = sql`
          WITH paginated_playrooms AS (
            SELECT p.*
            FROM playrooms p
            WHERE p.status = ANY(${statuses}) 
              AND (p.location = ${location} OR p.location = ${location + ', Montenegro'} OR p.location LIKE ${location + ',%'})
              AND (
                p.name ILIKE ${searchTerm} OR 
                p.address ILIKE ${searchTerm} OR 
                p.location ILIKE ${searchTerm}
              )
              AND p.coordinates_lat IS NOT NULL AND p.coordinates_lng IS NOT NULL
            ORDER BY p.created_at DESC
            LIMIT ${limit} OFFSET ${offset}
          )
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
          FROM paginated_playrooms p
          LEFT JOIN auth_users u ON p.user_id = u.id
          LEFT JOIN playroom_images pi ON p.id = pi.playroom_id
          LEFT JOIN playroom_amenities pa ON p.id = pa.playroom_id
          GROUP BY p.id, p.name, p.location, p.address, p.neighborhood, p.description, p.age_range, p.capacity, p.price, p.phone, p.coordinates_lat, p.coordinates_lng, p.rating, p.reviews_count, p.status, p.user_id, p.created_at, p.updated_at, p.instagram_url, p.facebook_url, p.google_reviews, p.google_reviews_rating, p.google_reviews_total, p.google_place_id, p.google_opening_hours, p.live_crowd, u.name, u.email
          ORDER BY p.created_at DESC
        `;
        if (includeTotal) {
          countQuery = sql`
            SELECT COUNT(*)::int AS total
            FROM playrooms p
            WHERE p.status = ANY(${statuses}) 
              AND (p.location = ${location} OR p.location = ${location + ', Montenegro'} OR p.location LIKE ${location + ',%'})
              AND (
                p.name ILIKE ${searchTerm} OR 
                p.address ILIKE ${searchTerm} OR 
                p.location ILIKE ${searchTerm}
              )
              AND p.coordinates_lat IS NOT NULL AND p.coordinates_lng IS NOT NULL
          `;
        }
      } else {
        query = sql`
          WITH paginated_playrooms AS (
            SELECT p.*
            FROM playrooms p
            WHERE p.status = ANY(${statuses}) 
              AND (p.location = ${location} OR p.location = ${location + ', Montenegro'} OR p.location LIKE ${location + ',%'})
              AND (
                p.name ILIKE ${searchTerm} OR 
                p.address ILIKE ${searchTerm} OR 
                p.location ILIKE ${searchTerm}
              )
            ORDER BY p.created_at DESC
            LIMIT ${limit} OFFSET ${offset}
          )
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
          FROM paginated_playrooms p
          LEFT JOIN auth_users u ON p.user_id = u.id
          LEFT JOIN playroom_images pi ON p.id = pi.playroom_id
          LEFT JOIN playroom_amenities pa ON p.id = pa.playroom_id
          GROUP BY p.id, p.name, p.location, p.address, p.neighborhood, p.description, p.age_range, p.capacity, p.price, p.phone, p.coordinates_lat, p.coordinates_lng, p.rating, p.reviews_count, p.status, p.user_id, p.created_at, p.updated_at, p.instagram_url, p.facebook_url, p.google_reviews, p.google_reviews_rating, p.google_reviews_total, p.google_place_id, p.google_opening_hours, p.live_crowd, u.name, u.email
          ORDER BY p.created_at DESC
        `;
        if (includeTotal) {
          countQuery = sql`
            SELECT COUNT(*)::int AS total
            FROM playrooms p
            WHERE p.status = ANY(${statuses}) 
              AND (p.location = ${location} OR p.location = ${location + ', Montenegro'} OR p.location LIKE ${location + ',%'})
              AND (
                p.name ILIKE ${searchTerm} OR 
                p.address ILIKE ${searchTerm} OR 
                p.location ILIKE ${searchTerm}
              )
          `;
        }
      }
    } else if (location && location !== "all") {
      // Only location filter
      if (hasCoordinates) {
        query = sql`
          WITH paginated_playrooms AS (
            SELECT p.*
            FROM playrooms p
            WHERE p.status = ANY(${statuses}) 
              AND (p.location = ${location} OR p.location = ${location + ', Montenegro'} OR p.location LIKE ${location + ',%'})
              AND p.coordinates_lat IS NOT NULL AND p.coordinates_lng IS NOT NULL
            ORDER BY p.created_at DESC
            LIMIT ${limit} OFFSET ${offset}
          )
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
          FROM paginated_playrooms p
          LEFT JOIN auth_users u ON p.user_id = u.id
          LEFT JOIN playroom_images pi ON p.id = pi.playroom_id
          LEFT JOIN playroom_amenities pa ON p.id = pa.playroom_id
          GROUP BY p.id, p.name, p.location, p.address, p.neighborhood, p.description, p.age_range, p.capacity, p.price, p.phone, p.coordinates_lat, p.coordinates_lng, p.rating, p.reviews_count, p.status, p.user_id, p.created_at, p.updated_at, p.instagram_url, p.facebook_url, p.google_reviews, p.google_reviews_rating, p.google_reviews_total, p.google_place_id, p.google_opening_hours, p.live_crowd, u.name, u.email
          ORDER BY p.created_at DESC
        `;
        if (includeTotal) {
          countQuery = sql`
            SELECT COUNT(*)::int AS total
            FROM playrooms p
            WHERE p.status = ANY(${statuses}) 
              AND (p.location = ${location} OR p.location = ${location + ', Montenegro'} OR p.location LIKE ${location + ',%'})
              AND p.coordinates_lat IS NOT NULL AND p.coordinates_lng IS NOT NULL
          `;
        }
      } else {
        query = sql`
          WITH paginated_playrooms AS (
            SELECT p.*
            FROM playrooms p
            WHERE p.status = ANY(${statuses}) 
              AND (p.location = ${location} OR p.location = ${location + ', Montenegro'} OR p.location LIKE ${location + ',%'})
            ORDER BY p.created_at DESC
            LIMIT ${limit} OFFSET ${offset}
          )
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
          FROM paginated_playrooms p
          LEFT JOIN auth_users u ON p.user_id = u.id
          LEFT JOIN playroom_images pi ON p.id = pi.playroom_id
          LEFT JOIN playroom_amenities pa ON p.id = pa.playroom_id
          GROUP BY p.id, p.name, p.location, p.address, p.neighborhood, p.description, p.age_range, p.capacity, p.price, p.phone, p.coordinates_lat, p.coordinates_lng, p.rating, p.reviews_count, p.status, p.user_id, p.created_at, p.updated_at, p.instagram_url, p.facebook_url, p.google_reviews, p.google_reviews_rating, p.google_reviews_total, p.google_place_id, p.google_opening_hours, p.live_crowd, u.name, u.email
          ORDER BY p.created_at DESC
        `;
        if (includeTotal) {
          countQuery = sql`
            SELECT COUNT(*)::int AS total
            FROM playrooms p
            WHERE p.status = ANY(${statuses}) 
              AND (p.location = ${location} OR p.location = ${location + ', Montenegro'} OR p.location LIKE ${location + ',%'})
          `;
        }
      }
    } else if (search && search.trim()) {
      // Only search filter
      const searchTerm = `%${search.trim()}%`;
      if (hasCoordinates) {
        query = sql`
          WITH paginated_playrooms AS (
            SELECT p.*
            FROM playrooms p
            WHERE p.status = ANY(${statuses})
              AND (
                p.name ILIKE ${searchTerm} OR 
                p.address ILIKE ${searchTerm} OR 
                p.location ILIKE ${searchTerm}
              )
              AND p.coordinates_lat IS NOT NULL AND p.coordinates_lng IS NOT NULL
            ORDER BY p.created_at DESC
            LIMIT ${limit} OFFSET ${offset}
          )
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
          FROM paginated_playrooms p
          LEFT JOIN auth_users u ON p.user_id = u.id
          LEFT JOIN playroom_images pi ON p.id = pi.playroom_id
          LEFT JOIN playroom_amenities pa ON p.id = pa.playroom_id
          GROUP BY p.id, p.name, p.location, p.address, p.neighborhood, p.description, p.age_range, p.capacity, p.price, p.phone, p.coordinates_lat, p.coordinates_lng, p.rating, p.reviews_count, p.status, p.user_id, p.created_at, p.updated_at, p.instagram_url, p.facebook_url, p.google_reviews, p.google_reviews_rating, p.google_reviews_total, p.google_place_id, p.google_opening_hours, p.live_crowd, u.name, u.email
          ORDER BY p.created_at DESC
        `;
        if (includeTotal) {
          countQuery = sql`
            SELECT COUNT(*)::int AS total
            FROM playrooms p
            WHERE p.status = ANY(${statuses})
              AND (
                p.name ILIKE ${searchTerm} OR 
                p.address ILIKE ${searchTerm} OR 
                p.location ILIKE ${searchTerm}
              )
              AND p.coordinates_lat IS NOT NULL AND p.coordinates_lng IS NOT NULL
          `;
        }
      } else {
        query = sql`
          WITH paginated_playrooms AS (
            SELECT p.*
            FROM playrooms p
            WHERE p.status = ANY(${statuses})
              AND (
                p.name ILIKE ${searchTerm} OR 
                p.address ILIKE ${searchTerm} OR 
                p.location ILIKE ${searchTerm}
              )
            ORDER BY p.created_at DESC
            LIMIT ${limit} OFFSET ${offset}
          )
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
          FROM paginated_playrooms p
          LEFT JOIN auth_users u ON p.user_id = u.id
          LEFT JOIN playroom_images pi ON p.id = pi.playroom_id
          LEFT JOIN playroom_amenities pa ON p.id = pa.playroom_id
          GROUP BY p.id, p.name, p.location, p.address, p.neighborhood, p.description, p.age_range, p.capacity, p.price, p.phone, p.coordinates_lat, p.coordinates_lng, p.rating, p.reviews_count, p.status, p.user_id, p.created_at, p.updated_at, p.instagram_url, p.facebook_url, p.google_reviews, p.google_reviews_rating, p.google_reviews_total, p.google_place_id, p.google_opening_hours, p.live_crowd, u.name, u.email
          ORDER BY p.created_at DESC
        `;
        if (includeTotal) {
          countQuery = sql`
            SELECT COUNT(*)::int AS total
            FROM playrooms p
            WHERE p.status = ANY(${statuses})
              AND (
                p.name ILIKE ${searchTerm} OR 
                p.address ILIKE ${searchTerm} OR 
                p.location ILIKE ${searchTerm}
              )
          `;
        }
      }
    } else {
      // No filters - only status
      if (hasCoordinates) {
        query = sql`
          WITH paginated_playrooms AS (
            SELECT p.*
            FROM playrooms p
            WHERE p.status = ANY(${statuses})
              AND p.coordinates_lat IS NOT NULL AND p.coordinates_lng IS NOT NULL
            ORDER BY p.created_at DESC
            LIMIT ${limit} OFFSET ${offset}
          )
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
          FROM paginated_playrooms p
          LEFT JOIN auth_users u ON p.user_id = u.id
          LEFT JOIN playroom_images pi ON p.id = pi.playroom_id
          LEFT JOIN playroom_amenities pa ON p.id = pa.playroom_id
          GROUP BY p.id, p.name, p.location, p.address, p.neighborhood, p.description, p.age_range, p.capacity, p.price, p.phone, p.coordinates_lat, p.coordinates_lng, p.rating, p.reviews_count, p.status, p.user_id, p.created_at, p.updated_at, p.instagram_url, p.facebook_url, p.google_reviews, p.google_reviews_rating, p.google_reviews_total, p.google_place_id, p.google_opening_hours, p.live_crowd, u.name, u.email
          ORDER BY p.created_at DESC
        `;
        if (includeTotal) {
          countQuery = sql`
            SELECT COUNT(*)::int AS total
            FROM playrooms p
            WHERE p.status = ANY(${statuses})
              AND p.coordinates_lat IS NOT NULL AND p.coordinates_lng IS NOT NULL
          `;
        }
      } else {
        query = sql`
          WITH paginated_playrooms AS (
            SELECT p.*
            FROM playrooms p
            WHERE p.status = ANY(${statuses})
            ORDER BY p.created_at DESC
            LIMIT ${limit} OFFSET ${offset}
          )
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
          FROM paginated_playrooms p
          LEFT JOIN auth_users u ON p.user_id = u.id
          LEFT JOIN playroom_images pi ON p.id = pi.playroom_id
          LEFT JOIN playroom_amenities pa ON p.id = pa.playroom_id
          GROUP BY p.id, p.name, p.location, p.address, p.neighborhood, p.description, p.age_range, p.capacity, p.price, p.phone, p.coordinates_lat, p.coordinates_lng, p.rating, p.reviews_count, p.status, p.user_id, p.created_at, p.updated_at, p.instagram_url, p.facebook_url, p.google_reviews, p.google_reviews_rating, p.google_reviews_total, p.google_place_id, p.google_opening_hours, p.live_crowd, u.name, u.email
          ORDER BY p.created_at DESC
        `;
        if (includeTotal) {
          countQuery = sql`
            SELECT COUNT(*)::int AS total
            FROM playrooms p
            WHERE p.status = ANY(${statuses})
          `;
        }
      }
    }

    const [result, countRows] = await Promise.all([
      query,
      includeTotal && countQuery ? countQuery : Promise.resolve(null),
    ]);
    
    // Add slug to each playroom
    const resultWithSlugs = result.map(playroom => ({
      ...playroom,
      slug: generateSlug(playroom.name)
    }));

    if (includeTotal) {
      const total = Number(countRows?.[0]?.total ?? 0);
      return Response.json({ data: resultWithSlugs, total });
    }

    return Response.json(resultWithSlugs);
  } catch (error) {
    console.error("Error fetching playrooms:", error);
    return Response.json(
      { 
        error: "Failed to fetch playrooms",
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

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      userId,
      name,
      location,
      address,
      neighborhood,
      description,
      ageRange,
      capacity,
      price,
      phone,
      coordinates,
      images,
      amenities,
      instagramUrl,
      facebookUrl,
      googlePlaceId,
    } = body;

    // Validate required fields
    if (
      !userId ||
      !name ||
      !location ||
      !address ||
      !description ||
      !ageRange ||
      !capacity ||
      !phone
    ) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Validate images - accept Cloudinary URLs or regular URLs, reject blob URLs
    // Only validate if images are provided
    if (images && images.length > 0) {
      const blobUrlPattern = /^blob:/i;
      const invalidImages = images.filter(url => blobUrlPattern.test(url));
      if (invalidImages.length > 0) {
        return Response.json(
          { 
            error: "Invalid image URLs detected. Please ensure all images are uploaded before submitting.",
            details: "Blob URLs cannot be saved. Please wait for all images to finish uploading."
          },
          { status: 400 }
        );
      }
    }
    
    // Cloudinary URLs (res.cloudinary.com) and regular HTTP/HTTPS URLs are allowed

    // Use coordinates from frontend (already geocoded)
    const finalCoordinates = coordinates;
    const placeId =
      typeof googlePlaceId === "string" && googlePlaceId.trim() !== ""
        ? googlePlaceId.trim()
        : null;

    // Start transaction
    const playroomResult = await sql`
      INSERT INTO playrooms (
        user_id, name, location, address, neighborhood, description,
        age_range, capacity, price, phone,
        coordinates_lat, coordinates_lng, status,
        instagram_url, facebook_url,
        google_place_id
      )
      VALUES (
        ${userId}, ${name}, ${location}, ${address}, ${neighborhood || null}, ${description},
        ${ageRange}, ${capacity}, ${price || null}, ${phone},
        ${finalCoordinates?.lat || null}, ${finalCoordinates?.lng || null}, 'pending',
        ${instagramUrl || null}, ${facebookUrl || null},
        ${placeId}
      )
      RETURNING *
    `;

    const playroom = playroomResult[0];

    // Insert images
    if (images && images.length > 0) {
      const imageValues = images.map((url, index) => ({
        playroom_id: playroom.id,
        image_url: url,
        image_order: index,
      }));

      for (const img of imageValues) {
        await sql`
          INSERT INTO playroom_images (playroom_id, image_url, image_order)
          VALUES (${img.playroom_id}, ${img.image_url}, ${img.image_order})
        `;
      }
    }

    // Insert amenities - filter out null/undefined/empty values
    if (amenities && amenities.length > 0) {
      const validAmenities = amenities.filter(amenity => 
        amenity !== null && 
        amenity !== undefined && 
        amenity !== '' && 
        typeof amenity === 'string'
      );
      
      for (const amenity of validAmenities) {
        await sql`
          INSERT INTO playroom_amenities (playroom_id, amenity_type)
          VALUES (${playroom.id}, ${amenity})
        `;
      }
    }

    try {
      const hosts = await sql`
        SELECT name, email FROM auth_users WHERE id = ${userId} LIMIT 1
      `;
      const host = hosts[0];
      await notifyPendingPlayroom({
        playroom,
        hostName: host?.name,
        hostEmail: host?.email,
      });
    } catch (emailError) {
      console.error("Failed to send pending playroom email:", emailError);
    }

    return Response.json({ success: true, playroom }, { status: 201 });
  } catch (error) {
    console.error("Error creating playroom:", error);
    return Response.json(
      { 
        error: error.message || "Failed to create playroom", 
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

