import sql from "../../../utils/sql.js";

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
        google_place_id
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

    // Check if we have cached Google reviews (less than 7 days old)
    if (playroom.google_reviews && Array.isArray(playroom.google_reviews) && playroom.google_reviews.length > 0) {
      const oldestCache = playroom.google_reviews
        .map(r => r.cached_at ? new Date(r.cached_at).getTime() : 0)
        .filter(t => t > 0)
        .sort((a, b) => a - b)[0];
      
      // If cached less than 7 days ago, return cached
      if (oldestCache && (Date.now() - oldestCache) < 7 * 24 * 60 * 60 * 1000) {
        // Extract rating and total reviews from cached reviews metadata if available
        const cachedRating = playroom.google_reviews_rating || null;
        const cachedTotalReviews = playroom.google_reviews_total || playroom.google_reviews.length;
        
        // If we have cached reviews but no rating/total, refresh to get them
        if (!cachedRating && cachedTotalReviews === playroom.google_reviews.length) {
          console.log(`[Google Reviews API] Cached reviews exist but missing rating/total, refreshing...`);
          // Continue to fetch fresh data below
        } else {
          return Response.json({
            reviews: playroom.google_reviews,
            rating: cachedRating,
            totalReviews: cachedTotalReviews,
            cached: true
          });
        }
      }
    }

    // Try to fetch Google Reviews if we have coordinates
    if (playroom.coordinates_lat && playroom.coordinates_lng) {
      console.log(`[Google Reviews API] Starting fetch for playroom ${id}: ${playroom.name}`);
      console.log(`[Google Reviews API] Coordinates: ${playroom.coordinates_lat}, ${playroom.coordinates_lng}`);
      console.log(`[Google Reviews API] Address: ${playroom.address}`);
      
      const googleReviewsData = await fetchGoogleReviews(
        playroom.coordinates_lat,
        playroom.coordinates_lng,
        playroom.name,
        playroom.address
      );

      console.log(`[Google Reviews API] Fetched ${googleReviewsData?.reviews?.length || 0} reviews`);

      if (googleReviewsData && googleReviewsData.reviews && googleReviewsData.reviews.length > 0) {
        // Add cache timestamp to each review
        const cachedReviews = googleReviewsData.reviews.map(review => ({
          ...review,
          cached_at: new Date().toISOString()
        }));

        console.log(`[Google Reviews API] Caching ${cachedReviews.length} reviews in database`);

        // Cache the reviews, rating, total reviews count, and place_id in database
        await sql`
          UPDATE playrooms
          SET 
            google_reviews = ${JSON.stringify(cachedReviews)}::jsonb,
            google_reviews_rating = ${googleReviewsData.rating || null},
            google_reviews_total = ${googleReviewsData.totalReviews || cachedReviews.length},
            google_place_id = ${googleReviewsData.placeId || null}
          WHERE id = ${id}
        `;

        return Response.json({
          reviews: cachedReviews,
          rating: googleReviewsData.rating || null,
          totalReviews: googleReviewsData.totalReviews || cachedReviews.length,
          cached: false
        });
      }
      
      // If we tried to fetch but got no results, return empty with message
      console.log(`[Google Reviews API] No reviews found for playroom ${id}`);
      return Response.json({
        reviews: [],
        cached: false,
        message: "No Google reviews found for this location"
      });
    }

    // No coordinates available
    return Response.json({
      reviews: [],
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
async function fetchGoogleReviews(lat, lng, name, address) {
  console.log(`[Google Reviews] Starting search for: "${name}" at ${lat}, ${lng}`);
  
  // Try server-side API key first (for Places API), fallback to public key
  const apiKey = import.meta.env.GOOGLE_PLACES_API_KEY || import.meta.env.VITE_PUBLIC_GOOGLE_MAPS_API_KEY;
  
  if (!apiKey) {
    console.warn("[Google Reviews] Google Maps API key not configured");
    return { reviews: [], rating: null, totalReviews: 0, placeId: null };
  }
  
  console.log(`[Google Reviews] Using API key: ${apiKey.substring(0, 10)}...`);

  try {
    // Step 1: Use Nearby Search to find places near coordinates
    // Search for establishments within 100m radius
    const nearbyUrl = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=100&type=establishment&key=${apiKey}`;
    
    console.log(`[Google Reviews] Making Nearby Search request (100m)...`);
    const nearbyResponse = await fetch(nearbyUrl);
    const nearbyData = await nearbyResponse.json();
    
    console.log(`[Google Reviews] Nearby Search (100m) response status: ${nearbyData.status}`);
    if (nearbyData.status !== 'OK') {
      console.log(`[Google Reviews] Nearby Search (100m) error: ${nearbyData.error_message || 'Unknown error'}`);
    }

    if (nearbyData.status !== 'OK' || !nearbyData.results || nearbyData.results.length === 0) {
      console.log(`[Google Reviews] Nearby Search (100m) failed: ${nearbyData.status}`);
      if (nearbyData.error_message) {
        console.log(`[Google Reviews] Error message: ${nearbyData.error_message}`);
      }
      
      // Try with larger radius (500m)
      console.log(`[Google Reviews] Trying Nearby Search with 500m radius...`);
      const nearbyUrl500 = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=500&type=establishment&key=${apiKey}`;
      const nearbyResponse500 = await fetch(nearbyUrl500);
      const nearbyData500 = await nearbyResponse500.json();
      
      console.log(`[Google Reviews] Nearby Search (500m) response status: ${nearbyData500.status}`);
      if (nearbyData500.status !== 'OK') {
        console.log(`[Google Reviews] Nearby Search (500m) error: ${nearbyData500.error_message || 'Unknown error'}`);
      }
      
      if (nearbyData500.status !== 'OK' || !nearbyData500.results || nearbyData500.results.length === 0) {
        console.log(`[Google Reviews] Nearby Search (500m) failed: ${nearbyData500.status}`);
        
        // Try text search as fallback
        const searchQuery = `${name} ${address}`;
        console.log(`[Google Reviews] Trying Text Search with query: "${searchQuery}"`);
        const textSearchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(searchQuery)}&location=${lat},${lng}&radius=1000&key=${apiKey}`;
        
        const textResponse = await fetch(textSearchUrl);
        const textData = await textResponse.json();

        console.log(`[Google Reviews] Text Search response status: ${textData.status}`);
        if (textData.status !== 'OK') {
          console.log(`[Google Reviews] Text Search error: ${textData.error_message || 'Unknown error'}`);
        }

        if (textData.status === 'OK' && textData.results && textData.results.length > 0) {
          console.log(`[Google Reviews] Text Search found ${textData.results.length} results`);
          const bestTextMatch = findBestMatch(textData.results, name, address);
          if (bestTextMatch) {
            console.log(`[Google Reviews] Best Text Search match: ${bestTextMatch.name} (${bestTextMatch.place_id})`);
            const reviewsData = await fetchPlaceReviews(bestTextMatch.place_id, apiKey);
            return { ...reviewsData, placeId: bestTextMatch.place_id };
          } else {
            console.log(`[Google Reviews] No good match found in Text Search results`);
          }
        }
        
        console.log(`[Google Reviews] All search methods failed. Returning empty array.`);
        return { reviews: [], rating: null, totalReviews: 0, placeId: null };
      }
      
      // Find best match by name similarity
      console.log(`[Google Reviews] Nearby Search (500m) found ${nearbyData500.results.length} results`);
      const bestMatch = findBestMatch(nearbyData500.results, name, address);
      if (bestMatch) {
        console.log(`[Google Reviews] Best match found: ${bestMatch.name} (${bestMatch.place_id})`);
        const reviewsData = await fetchPlaceReviews(bestMatch.place_id, apiKey);
        return { ...reviewsData, placeId: bestMatch.place_id };
      }
      
      console.log(`[Google Reviews] No good match found in nearby results (500m)`);
      return { reviews: [], rating: null, totalReviews: 0, placeId: null };
    }

    // Find best match from nearby results
    console.log(`[Google Reviews] Nearby Search (100m) found ${nearbyData.results.length} results`);
    const bestMatch = findBestMatch(nearbyData.results, name, address);
    
    if (bestMatch) {
      console.log(`[Google Reviews] Best match found in Nearby (100m): ${bestMatch.name} (${bestMatch.place_id})`);
      const reviewsData = await fetchPlaceReviews(bestMatch.place_id, apiKey);
      if (reviewsData && reviewsData.reviews && reviewsData.reviews.length > 0) {
        return { ...reviewsData, placeId: bestMatch.place_id };
      }
      console.log(`[Google Reviews] Best match found but has no reviews, trying text search...`);
    } else {
      console.log(`[Google Reviews] No good match found in nearby results (100m), trying text search...`);
    }

    // If no good match, try text search as fallback
    const searchQuery = `${name} ${address}`;
    const textSearchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(searchQuery)}&location=${lat},${lng}&radius=1000&key=${apiKey}`;
    
    const textResponse = await fetch(textSearchUrl);
    const textData = await textResponse.json();

    if (textData.status === 'OK' && textData.results && textData.results.length > 0) {
      const bestTextMatch = findBestMatch(textData.results, name, address);
      if (bestTextMatch) {
        const reviewsData = await fetchPlaceReviews(bestTextMatch.place_id, apiKey);
        return { ...reviewsData, placeId: bestTextMatch.place_id };
      }
    }

    return { reviews: [], rating: null, totalReviews: 0, placeId: null };

  } catch (error) {
    console.error("Error fetching Google Reviews:", error);
    return { reviews: [], rating: null, totalReviews: 0, placeId: null };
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
  
  console.log(`[Google Reviews] Best match scores:`, scoredResults.slice(0, 3).map(r => ({ name: r.place.name, score: r.score })));
  
  // Return best match if score is reasonable (lowered threshold to 15 for better matching)
  if (scoredResults[0] && scoredResults[0].score >= 15) {
    return scoredResults[0].place;
  }
  
  // If no good match but we have results, return the first one (might still be correct)
  if (results.length > 0) {
    console.log(`[Google Reviews] No high-scoring match, returning first result: ${results[0].name}`);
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
      const newApiUrl = `https://places.googleapis.com/v1/places/${placeId}`;
      const newApiResponse = await fetch(newApiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': 'reviews,rating,userRatingCount,displayName'
        }
      });
      
      if (newApiResponse.ok) {
        const newApiData = await newApiResponse.json();
        if (newApiData.reviews && newApiData.reviews.length > 0) {
          console.log(`[Google Reviews] New API found ${newApiData.reviews.length} reviews`);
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
            totalReviews: newApiData.userRatingCount || reviews.length
          };
        }
      }
    } catch (newApiError) {
      console.log(`[Google Reviews] New API not available, using legacy API: ${newApiError.message}`);
    }
    
    // Fallback to legacy API (max 5 reviews)
    const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=reviews,rating,user_ratings_total,name&key=${apiKey}`;
    
    console.log(`[Google Reviews] Fetching Place Details for: ${placeId}`);
    const response = await fetch(detailsUrl);
    const data = await response.json();
    
    console.log(`[Google Reviews] Place Details response status: ${data.status}`);

    if (data.status !== 'OK') {
      console.log(`[Google Reviews] Place Details failed: ${data.status}`);
      return { reviews: [], rating: null, totalReviews: 0 };
    }

    if (!data.result) {
      console.log(`[Google Reviews] Place Details: no result data`);
      return { reviews: [], rating: null, totalReviews: 0 };
    }

    if (!data.result.reviews || data.result.reviews.length === 0) {
      console.log(`[Google Reviews] Place ${placeId} has no reviews`);
      return { reviews: [], rating: data.result.rating || null, totalReviews: data.result.user_ratings_total || 0 };
    }

    console.log(`[Google Reviews] Found ${data.result.reviews.length} reviews for place ${placeId} (legacy API limit: max 5)`);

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
      totalReviews: data.result.user_ratings_total || reviews.length
    };

  } catch (error) {
    console.error("Error fetching place reviews:", error);
    return { reviews: [], rating: null, totalReviews: 0 };
  }
}

