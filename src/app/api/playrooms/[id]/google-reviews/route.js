import sql from "../../../utils/sql.js";

/** Server-side Places Web Service needs a key allowed for server (IP / none). Browser-referrer-only keys return REQUEST_DENIED here. */
function getPlacesApiKey() {
  const fromProcess =
    typeof process !== "undefined" && process.env
      ? process.env.GOOGLE_PLACES_API_KEY ||
          process.env.VITE_PUBLIC_GOOGLE_MAPS_API_KEY ||
          process.env.GOOGLE_MAPS_API_KEY
      : "";
  if (fromProcess) return fromProcess.trim();
  return String(
    import.meta.env?.GOOGLE_PLACES_API_KEY ||
      import.meta.env?.VITE_PUBLIC_GOOGLE_MAPS_API_KEY ||
      ""
  ).trim();
}

/**
 * GET /api/playrooms/[id]/google-reviews
 * Fetches Google Reviews for a playroom using coordinates and Google Places API
 * Uses Nearby Search to find the place, then Place Details to get reviews
 */
export async function GET(request, { params }) {
  try {
    const { id } = params;

    // Validate ID
    if (!id || isNaN(Number(id)) || id.includes('.')) {
      return Response.json(
        { error: "Invalid playroom ID" },
        { status: 400 }
      );
    }

    // Get playroom data with coordinates
    const playroomResult = await sql`
      SELECT 
        id, 
        name, 
        address, 
        coordinates_lat, 
        coordinates_lng,
        google_reviews,
        google_reviews_rating,
        google_reviews_total,
        google_place_id,
        google_opening_hours
      FROM playrooms 
      WHERE id = ${id}
    `;

    if (playroomResult.length === 0) {
      return Response.json(
        { error: "Playroom not found" },
        { status: 404 }
      );
    }

    const playroom = playroomResult[0];

    // Check if we have cached Google reviews (24 hours cache)
    const CACHE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
    
    if (playroom.google_reviews && Array.isArray(playroom.google_reviews) && playroom.google_reviews.length > 0) {
      const oldestCache = playroom.google_reviews
        .map(r => r.cached_at ? new Date(r.cached_at).getTime() : 0)
        .filter(t => t > 0)
        .sort((a, b) => a - b)[0];
      
      const cacheAge = oldestCache ? (Date.now() - oldestCache) : Infinity;
      const isCacheValid = oldestCache && cacheAge < CACHE_DURATION_MS;
      
      // If cached less than 7 days ago, return cached
      if (isCacheValid) {
        // Extract rating and total reviews from cached reviews metadata if available
        const cachedRating = playroom.google_reviews_rating || null;
        const cachedTotalReviews = playroom.google_reviews_total || playroom.google_reviews.length;
        const hasOpeningHours = playroom.google_opening_hours !== null && playroom.google_opening_hours !== undefined;
        
        if (!cachedRating && cachedTotalReviews === playroom.google_reviews.length) {
          // Continue to fetch fresh data below
        } else if (!hasOpeningHours) {
          // Continue to fetch fresh data below
        } else {
          return Response.json({
            reviews: playroom.google_reviews,
            rating: cachedRating,
            totalReviews: cachedTotalReviews,
            openingHours: playroom.google_opening_hours || null,
            cached: true
          });
        }
      }
    }

    const apiKey = getPlacesApiKey();

    if (playroom.google_place_id && apiKey) {
      const fromPlaceId = await fetchPlaceReviews(playroom.google_place_id, apiKey);
      if (
        fromPlaceId &&
        ((fromPlaceId.reviews && fromPlaceId.reviews.length > 0) ||
          fromPlaceId.rating != null ||
          (fromPlaceId.totalReviews != null && fromPlaceId.totalReviews > 0))
      ) {
        const cachedReviews = (fromPlaceId.reviews || []).map((review) => ({
          ...review,
          cached_at: new Date().toISOString(),
        }));
        await sql`
          UPDATE playrooms
          SET 
            google_reviews = ${JSON.stringify(cachedReviews)}::jsonb,
            google_reviews_rating = ${fromPlaceId.rating || null},
            google_reviews_total = ${fromPlaceId.totalReviews ?? cachedReviews.length},
            google_place_id = ${playroom.google_place_id},
            google_opening_hours = ${fromPlaceId.openingHours ? JSON.stringify(fromPlaceId.openingHours) : null}::jsonb
          WHERE id = ${id}
        `;
        return Response.json({
          reviews: cachedReviews,
          rating: fromPlaceId.rating || null,
          totalReviews: fromPlaceId.totalReviews ?? cachedReviews.length,
          openingHours: fromPlaceId.openingHours || null,
          cached: false,
        });
      }
    }

    if (playroom.coordinates_lat && playroom.coordinates_lng) {
      const googleReviewsData = await fetchGoogleReviews(
        playroom.coordinates_lat,
        playroom.coordinates_lng,
        playroom.name,
        playroom.address,
        apiKey
      );

      if (googleReviewsData?.openingHours) {
        await sql`
          UPDATE playrooms
          SET 
            google_opening_hours = ${JSON.stringify(googleReviewsData.openingHours)}::jsonb
          WHERE id = ${id}
        `;
      }

      if (googleReviewsData && googleReviewsData.reviews && googleReviewsData.reviews.length > 0) {
        const cachedReviews = googleReviewsData.reviews.map(review => ({
          ...review,
          cached_at: new Date().toISOString()
        }));

        // Cache the reviews, rating, total reviews count, place_id, and opening_hours in database
        await sql`
          UPDATE playrooms
          SET 
            google_reviews = ${JSON.stringify(cachedReviews)}::jsonb,
            google_reviews_rating = ${googleReviewsData.rating || null},
            google_reviews_total = ${googleReviewsData.totalReviews || cachedReviews.length},
            google_place_id = ${googleReviewsData.placeId || null},
            google_opening_hours = ${googleReviewsData.openingHours ? JSON.stringify(googleReviewsData.openingHours) : null}::jsonb
          WHERE id = ${id}
        `;

        return Response.json({
          reviews: cachedReviews,
          rating: googleReviewsData.rating || null,
          totalReviews: googleReviewsData.totalReviews || cachedReviews.length,
          openingHours: googleReviewsData.openingHours || null,
          cached: false
        });
      }
      
      return Response.json({
        reviews: [],
        openingHours: googleReviewsData?.openingHours || null,
        cached: false,
        message: "No Google reviews found for this location"
      });
    }

    // No coordinates available
    return Response.json({
      reviews: [],
      openingHours: null,
      cached: false,
      message: "No coordinates available for this playroom"
    });

  } catch (error) {
    console.error("Error fetching Google reviews:", error);
    return Response.json(
      { 
        error: "Failed to fetch Google reviews",
        message: error.message || "Unknown error"
      },
      { status: 500 }
    );
  }
}

/**
 * Fetch Google Reviews using Places API
 * Strategy: Use Nearby Search with coordinates, then Place Details for reviews
 */
async function fetchGoogleReviews(lat, lng, name, address, apiKey) {
  const language = 'sr-Latn'; // Serbian Latin script
  console.log(`[Google Reviews] Starting search for: "${name}" at ${lat}, ${lng}`);
  
  if (!apiKey) {
    console.warn("[Google Reviews] Google Maps API key not configured");
    return { reviews: [], rating: null, totalReviews: 0, placeId: null, openingHours: null };
  }
  
  try {
    // Nearby without type=establishment — playrooms are often point_of_interest / other types, not "establishment"
    const nearbyUrl = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=100&language=${language}&key=${apiKey}`;
    
    const nearbyResponse = await fetch(nearbyUrl);
    const nearbyData = await nearbyResponse.json();

    if (nearbyData.status !== 'OK' || !nearbyData.results || nearbyData.results.length === 0) {
      if (nearbyData.status && nearbyData.status !== 'ZERO_RESULTS') {
        console.warn("[Google Reviews] nearby 100m:", nearbyData.status, nearbyData.error_message || "");
      }
      const nearbyUrl500 = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=500&language=${language}&key=${apiKey}`;
      const nearbyResponse500 = await fetch(nearbyUrl500);
      const nearbyData500 = await nearbyResponse500.json();
      
      if (nearbyData500.status !== 'OK' || !nearbyData500.results || nearbyData500.results.length === 0) {
        if (nearbyData500.status && nearbyData500.status !== 'ZERO_RESULTS') {
          console.warn("[Google Reviews] nearby 500m:", nearbyData500.status, nearbyData500.error_message || "");
        }
        const searchQuery = `${name} ${address}`;
        const textSearchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(searchQuery)}&location=${lat},${lng}&radius=2000&language=${language}&key=${apiKey}`;
        
        const textResponse = await fetch(textSearchUrl);
        const textData = await textResponse.json();

        if (textData.status === 'OK' && textData.results && textData.results.length > 0) {
          const bestTextMatch = findBestMatch(textData.results, name, address);
          if (bestTextMatch) {
            const reviewsData = await fetchPlaceReviews(bestTextMatch.place_id, apiKey);
            return { ...reviewsData, placeId: bestTextMatch.place_id };
          }
        }
        if (textData.status && textData.status !== 'OK' && textData.status !== 'ZERO_RESULTS') {
          console.warn("[Google Reviews] textsearch:", textData.status, textData.error_message || "");
        }
        
        return { reviews: [], rating: null, totalReviews: 0, placeId: null, openingHours: null };
      }
      
      const bestMatch = findBestMatch(nearbyData500.results, name, address);
      if (bestMatch) {
        const reviewsData = await fetchPlaceReviews(bestMatch.place_id, apiKey);
        return { ...reviewsData, placeId: bestMatch.place_id };
      }
      
      return { reviews: [], rating: null, totalReviews: 0, placeId: null, openingHours: null };
    }

    const bestMatch = findBestMatch(nearbyData.results, name, address);
    
    if (bestMatch) {
      const reviewsData = await fetchPlaceReviews(bestMatch.place_id, apiKey);
      if (reviewsData) {
        if (reviewsData.reviews && reviewsData.reviews.length > 0) {
          return { ...reviewsData, placeId: bestMatch.place_id };
        } else if (reviewsData.openingHours) {
          return { ...reviewsData, placeId: bestMatch.place_id };
        }
      }
    }

    // If no good match, try text search as fallback
    const searchQuery = `${name} ${address}`;
    const textSearchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(searchQuery)}&location=${lat},${lng}&radius=2000&language=${language}&key=${apiKey}`;
    
    const textResponse = await fetch(textSearchUrl);
    const textData = await textResponse.json();

    if (textData.status === 'OK' && textData.results && textData.results.length > 0) {
      const bestTextMatch = findBestMatch(textData.results, name, address);
      if (bestTextMatch) {
        const reviewsData = await fetchPlaceReviews(bestTextMatch.place_id, apiKey);
        if (reviewsData) {
          return { ...reviewsData, placeId: bestTextMatch.place_id };
        }
      }
    }

    return { reviews: [], rating: null, totalReviews: 0, placeId: null, openingHours: null };

  } catch (error) {
    console.error("Error fetching Google Reviews:", error);
    return { reviews: [], rating: null, totalReviews: 0, placeId: null, openingHours: null };
  }
}

/**
 * Find best matching place from search results
 * Compares name and address similarity
 */
function findBestMatch(results, targetName, targetAddress) {
  if (!results || results.length === 0) return null;
  
  const targetNameLower = (targetName || '').toLowerCase().trim();
  const targetAddressLower = (targetAddress || '').toLowerCase().trim();
  
  // Score each result
  const scoredResults = results.map(place => {
    const placeName = (place.name || '').toLowerCase().trim();
    const placeAddress = (place.vicinity || place.formatted_address || '').toLowerCase().trim();
    
    let score = 0;
    
    // Name matching (higher weight)
    if (targetNameLower && placeName) {
      // Exact match
      if (placeName === targetNameLower) {
        score += 100;
      }
      // Contains match (check both directions)
      else if (placeName.includes(targetNameLower) || targetNameLower.includes(placeName)) {
        score += 50;
      }
      // Check if target name is a significant part of place name (for cases like "Dreamland" vs "DreamLand igraonica...")
      else if (placeName.startsWith(targetNameLower) || placeName.includes(' ' + targetNameLower)) {
        score += 60;
      }
      // Word overlap - check for significant words
      else {
        const targetWords = targetNameLower.split(/\s+/).filter(w => w.length > 2); // Ignore short words
        const placeWords = placeName.split(/\s+/).filter(w => w.length > 2);
        const commonWords = targetWords.filter(w => placeWords.includes(w));
        score += commonWords.length * 15;
        
        // Also check for partial word matches (e.g., "dreamland" vs "dreamland")
        const targetMainWord = targetWords[0] || targetNameLower;
        if (placeName.includes(targetMainWord)) {
          score += 40;
        }
      }
    }
    
    // Address matching
    if (targetAddressLower && placeAddress) {
      if (placeAddress.includes(targetAddressLower) || targetAddressLower.includes(placeAddress)) {
        score += 30;
      }
    }
    
    return { place, score };
  });
  
  // Sort by score and return best match
  scoredResults.sort((a, b) => b.score - a.score);
  
  
  // Return best match if score is reasonable (lowered threshold to 15 for better matching)
  if (scoredResults[0] && scoredResults[0].score >= 15) {
    return scoredResults[0].place;
  }
  
  if (results.length > 0) {
    return results[0];
  }
  
  return null;
}

/**
 * Fetch reviews for a specific place using place_id
 */
async function fetchPlaceReviews(placeId, apiKey) {
  try {
    // Try Places API (New) first for more reviews, fallback to legacy API
    // New API endpoint supports more reviews
    // Legacy API endpoint: https://maps.googleapis.com/maps/api/place/details/json (max 5 reviews)
    
    // Try New Places API first (supports more reviews)
    try {
      // Google Places API uses 'sr-Latn' for Serbian Latin script
      const newApiUrl = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=sr-Latn`;
      const newApiResponse = await fetch(newApiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': 'reviews,rating,userRatingCount,displayName,currentOpeningHours,regularOpeningHours',
          'Accept-Language': 'sr-Latn,en'
        }
      });
      
      if (newApiResponse.ok) {
        const newApiData = await newApiResponse.json();
        const openingHours = newApiData.currentOpeningHours || newApiData.regularOpeningHours || null;
        
        if (newApiData.reviews && newApiData.reviews.length > 0) {
          // New API returns up to 5 reviews per request
          const reviews = newApiData.reviews.slice(0, 5).map(review => ({
            name: review.authorAttribution?.displayName || "Anonymous",
            rating: review.rating || 5,
            text: review.text?.text || "",
            date: review.publishTime ? new Date(review.publishTime).toLocaleDateString('sr-RS', { month: 'long', year: 'numeric' }) : (review.relativePublishTimeDescription || "Nedavno"),
            source: "google",
            profile_photo_url: review.authorAttribution?.photoUri || null,
            time: review.publishTime || null
          }));
          return {
            reviews: reviews,
            rating: newApiData.rating || null,
            totalReviews: newApiData.userRatingCount || reviews.length,
            openingHours: openingHours
          };
        } else {
          return {
            reviews: [],
            rating: newApiData.rating || null,
            totalReviews: newApiData.userRatingCount || 0,
            openingHours: openingHours
          };
        }
      }
    } catch (newApiError) {
      // Fallback to legacy API
    }
    
    const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=reviews,rating,user_ratings_total,name,opening_hours&language=sr-Latn&key=${apiKey}`;
    
    const response = await fetch(detailsUrl);
    const data = await response.json();

    if (data.status !== 'OK') {
      return { reviews: [], rating: null, totalReviews: 0, openingHours: null };
    }

    if (!data.result) {
      return { reviews: [], rating: null, totalReviews: 0, openingHours: null };
    }

    if (!data.result.reviews || data.result.reviews.length === 0) {
      return { 
        reviews: [], 
        rating: data.result.rating || null, 
        totalReviews: data.result.user_ratings_total || 0,
        openingHours: data.result.opening_hours || null
      };
    }

    // Transform Google reviews to our format
    const reviews = data.result.reviews.map(review => ({
      name: review.author_name || "Anonymous",
      rating: review.rating || 5,
      text: review.text || "",
      date: review.relative_time_description || (review.time ? new Date(review.time * 1000).toLocaleDateString('sr-RS', { month: 'long', year: 'numeric' }) : "Nedavno"),
      source: "google",
      profile_photo_url: review.profile_photo_url || null,
      time: review.time || null
    }));
    
    return {
      reviews: reviews,
      rating: data.result.rating || null,
      totalReviews: data.result.user_ratings_total || reviews.length,
      openingHours: data.result.opening_hours || null
    };

  } catch (error) {
    console.error("Error fetching place reviews:", error);
    return { reviews: [], rating: null, totalReviews: 0, openingHours: null };
  }
}

