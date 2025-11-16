import sql from "../../utils/sql.js";

/**
 * POST /api/admin/update-coordinates
 * Updates coordinates for all playrooms based on their address using Google Geocoding API
 */
export async function POST(request) {
  try {
    const apiKey = import.meta.env.VITE_PUBLIC_GOOGLE_MAPS_API_KEY;
    
    if (!apiKey) {
      return Response.json(
        { error: "Google Maps API key not configured" },
        { status: 500 }
      );
    }

    // Get all playrooms without coordinates or with null coordinates
    const playrooms = await sql`
      SELECT id, name, location, address, coordinates_lat, coordinates_lng
      FROM playrooms
      WHERE coordinates_lat IS NULL OR coordinates_lng IS NULL
      ORDER BY id
    `;

    if (playrooms.length === 0) {
      return Response.json({
        success: true,
        message: "All playrooms already have coordinates",
        updated: 0,
        failed: 0,
      });
    }

    const results = {
      updated: 0,
      failed: 0,
      errors: [],
    };

    // Process each playroom
    for (const playroom of playrooms) {
      try {
        // Try multiple address combinations for better geocoding results
        const addressOptions = [];
        
        // Option 1: Full address with location (most specific)
        if (playroom.address && playroom.location) {
          addressOptions.push(`${playroom.address}, ${playroom.location}`);
        }
        
        // Option 2: Just location (city) - prioritize location from response
        if (playroom.location && playroom.location.trim()) {
          addressOptions.push(playroom.location);
        }
        
        // Option 3: Just address if it's complete (fallback)
        if (playroom.address && playroom.address.trim()) {
          addressOptions.push(playroom.address);
        }
        
        // If no address options, skip
        if (addressOptions.length === 0) {
          results.failed++;
          results.errors.push({
            id: playroom.id,
            name: playroom.name,
            address: 'No address or location',
            error: 'Missing address and location',
          });
          continue;
        }

        let geocoded = false;
        
        // Try each address option until one works
        for (const address of addressOptions) {
          try {
            // Encode address for URL
            const encodedAddress = encodeURIComponent(address);
            
            // Call Google Geocoding API
            const geocodingUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodedAddress}&key=${apiKey}`;
            
            const geocodeResponse = await fetch(geocodingUrl);
            const geocodeData = await geocodeResponse.json();

            if (geocodeData.status === 'OK' && geocodeData.results && geocodeData.results.length > 0) {
              const location = geocodeData.results[0].geometry.location;
              const lat = parseFloat(location.lat);
              const lng = parseFloat(location.lng);

              // Update coordinates in database
              await sql`
                UPDATE playrooms
                SET coordinates_lat = ${lat}, coordinates_lng = ${lng}
                WHERE id = ${playroom.id}
              `;

              results.updated++;
              console.log(`[Update Coordinates] Updated playroom ${playroom.id} (${playroom.name}) using "${address}": ${lat}, ${lng}`);
              geocoded = true;
              break; // Success, move to next playroom
            }
          } catch (error) {
            // Continue to next address option
            continue;
          }
        }

        if (!geocoded) {
          // All address options failed
          const errorMsg = 'All address options failed';
          results.failed++;
          results.errors.push({
            id: playroom.id,
            name: playroom.name,
            address: addressOptions.join(' | '),
            error: errorMsg,
          });
          console.warn(`[Update Coordinates] Failed for playroom ${playroom.id} (${playroom.name}): ${errorMsg}`);
        }

        // Add small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        results.failed++;
        results.errors.push({
          id: playroom.id,
          name: playroom.name,
          address: `${playroom.address}, ${playroom.location}`,
          error: error.message || 'Unknown error',
        });
        console.error(`[Update Coordinates] Error for playroom ${playroom.id}:`, error);
      }
    }

    return Response.json({
      success: true,
      message: `Updated ${results.updated} playrooms, ${results.failed} failed`,
      updated: results.updated,
      failed: results.failed,
      total: playrooms.length,
      errors: results.errors,
    });
  } catch (error) {
    console.error("[Update Coordinates] Error:", error);
    return Response.json(
      {
        error: "Failed to update coordinates",
        message: error.message || "Unknown error",
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}

