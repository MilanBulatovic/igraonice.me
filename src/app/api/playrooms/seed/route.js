import sql from "../../utils/sql.js";

/**
 * POST /api/playrooms/seed
 * Adds test playrooms with images for pagination testing
 * WARNING: This endpoint should be disabled in production!
 */
export async function POST(request) {
  // Only allow in development
  if (process.env.NODE_ENV === 'production') {
    return Response.json(
      { error: "This endpoint is disabled in production" },
      { status: 403 }
    );
  }

  try {
    // Get user_id from existing playrooms or users, or create a test user
    let userId;
    const existingPlayroom = await sql`SELECT user_id FROM playrooms LIMIT 1`;
    
    if (existingPlayroom.length > 0) {
      userId = existingPlayroom[0].user_id;
      console.log('Using existing user ID from playrooms:', userId);
    } else {
      // Try to get any user from auth_users (preferred - has all auth data)
      const authUser = await sql`SELECT id FROM auth_users LIMIT 1`;
      if (authUser.length > 0) {
        userId = authUser[0].id;
        console.log('Using existing user ID from auth_users:', userId);
      } else {
        // Create a test user in auth_users (required for foreign key)
        const testUserId = crypto.randomUUID();
        await sql`
          INSERT INTO auth_users (id, email, name, email_verified, created_at, updated_at, role)
          VALUES (${testUserId}, 'seed@playbnb.test', 'Seed Test User', false, NOW(), NOW(), 'user')
          ON CONFLICT (id) DO NOTHING
        `;
        userId = testUserId;
        console.log('Created test user for seeding:', userId);
      }
    }

    const testPlayrooms = [
      {
        name: 'Adventure Playground',
        location: 'Podgorica, Montenegro',
        address: 'Bulevar Svetog Petra Cetinjskog 123',
        description: 'A spacious indoor playground with climbing walls, ball pits, and interactive games. Perfect for active kids who love to explore and play.',
        ageRange: '3-12 years',
        capacity: 30,
        price: 15.00,
        phone: '+382 20 123 456',
        hostName: 'Adventure Host',
        coordinates: { lat: 42.4304, lng: 19.2594 },
        rating: 4.8,
        reviewsCount: 24,
        images: [
          'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
        ],
        amenities: ['WiFi', 'Parking', 'Security cameras'],
      },
      {
        name: 'Creative Kids Studio',
        location: 'Budva, Montenegro',
        address: 'Njegoševa 45',
        description: 'An artistic playroom with craft stations, painting areas, and creative workshops. Ideal for children who love arts and crafts.',
        ageRange: '4-10 years',
        capacity: 20,
        price: 12.00,
        phone: '+382 33 234 567',
        hostName: 'Creative Host',
        coordinates: { lat: 42.2864, lng: 18.8500 },
        rating: 4.6,
        reviewsCount: 18,
        images: [
          'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop',
        ],
        amenities: ['WiFi', 'Snack bar'],
      },
      {
        name: 'Little Explorers Zone',
        location: 'Kotor, Montenegro',
        address: 'Stari Grad 12',
        description: 'A themed playroom with educational toys, puzzles, and learning stations. Great for curious minds and early development.',
        ageRange: '2-8 years',
        capacity: 25,
        price: 10.00,
        phone: '+382 32 345 678',
        hostName: 'Explorer Host',
        coordinates: { lat: 42.4247, lng: 18.7712 },
        rating: 4.9,
        reviewsCount: 31,
        images: [
          'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop',
        ],
        amenities: ['WiFi', 'Parking', 'Security cameras', 'Snack bar'],
      },
      {
        name: 'Sports & Games Arena',
        location: 'Tivat, Montenegro',
        address: 'Obala bb',
        description: 'A large playroom with sports equipment, board games, and team activities. Perfect for active playdates and group events.',
        ageRange: '5-14 years',
        capacity: 35,
        price: 18.00,
        phone: '+382 32 456 789',
        hostName: 'Sports Host',
        coordinates: { lat: 42.4344, lng: 18.6961 },
        rating: 4.7,
        reviewsCount: 22,
        images: [
          'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
        ],
        amenities: ['WiFi', 'Parking', 'Snack bar'],
      },
      {
        name: 'Magic Castle Playroom',
        location: 'Podgorica, Montenegro',
        address: 'Slobode 78',
        description: 'A fantasy-themed playroom with castle structures, dress-up areas, and imaginative play zones. Every child becomes a prince or princess!',
        ageRange: '3-9 years',
        capacity: 28,
        price: 14.00,
        phone: '+382 20 567 890',
        hostName: 'Magic Host',
        coordinates: { lat: 42.4304, lng: 19.2594 },
        rating: 4.8,
        reviewsCount: 27,
        images: [
          'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop',
        ],
        amenities: ['WiFi', 'Parking', 'Security cameras'],
      },
      {
        name: 'Science Lab for Kids',
        location: 'Budva, Montenegro',
        address: 'Mediteranska 15',
        description: 'An educational playroom with science experiments, microscopes, and hands-on learning activities. Spark curiosity and love for science!',
        ageRange: '6-12 years',
        capacity: 22,
        price: 16.00,
        phone: '+382 33 678 901',
        hostName: 'Science Host',
        coordinates: { lat: 42.2864, lng: 18.8500 },
        rating: 4.9,
        reviewsCount: 19,
        images: [
          'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
        ],
        amenities: ['WiFi', 'Security cameras'],
      },
      {
        name: 'Music & Dance Studio',
        location: 'Kotor, Montenegro',
        address: 'Trg od Oružja 3',
        description: 'A vibrant playroom with musical instruments, dance floor, and performance area. Perfect for little musicians and dancers.',
        ageRange: '4-12 years',
        capacity: 24,
        price: 13.00,
        phone: '+382 32 789 012',
        hostName: 'Music Host',
        coordinates: { lat: 42.4247, lng: 18.7712 },
        rating: 4.7,
        reviewsCount: 16,
        images: [
          'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
        ],
        amenities: ['WiFi', 'Parking', 'Snack bar'],
      },
      {
        name: 'Nature & Garden Playroom',
        location: 'Tivat, Montenegro',
        address: 'Bokeška 22',
        description: 'An eco-friendly playroom with plant areas, nature exploration stations, and outdoor-inspired activities. Connect with nature!',
        ageRange: '3-10 years',
        capacity: 26,
        price: 11.00,
        phone: '+382 32 890 123',
        hostName: 'Nature Host',
        coordinates: { lat: 42.4344, lng: 18.6961 },
        rating: 4.6,
        reviewsCount: 14,
        images: [
          'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop',
        ],
        amenities: ['WiFi', 'Parking'],
      },
      {
        name: 'Pirate Adventure Cove',
        location: 'Podgorica, Montenegro',
        address: 'Centar, Vuka Karadžića 15',
        description: 'Ahoy! A pirate-themed playroom with ship structures, treasure hunts, and swashbuckling adventures. Perfect for little pirates!',
        ageRange: '4-11 years',
        capacity: 30,
        price: 16.00,
        phone: '+382 20 901 234',
        hostName: 'Pirate Host',
        coordinates: { lat: 42.4304, lng: 19.2594 },
        rating: 4.8,
        reviewsCount: 21,
        images: [
          'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop',
        ],
        amenities: ['WiFi', 'Parking', 'Security cameras', 'Snack bar'],
      },
      {
        name: 'Space Station Playroom',
        location: 'Budva, Montenegro',
        address: 'Bečići, Sunčana obala 8',
        description: 'Blast off into space! A futuristic playroom with space-themed activities, rocket ships, and astronaut adventures.',
        ageRange: '5-12 years',
        capacity: 28,
        price: 17.00,
        phone: '+382 33 012 345',
        hostName: 'Space Host',
        coordinates: { lat: 42.2864, lng: 18.8500 },
        rating: 4.9,
        reviewsCount: 29,
        images: [
          'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
        ],
        amenities: ['WiFi', 'Parking', 'Security cameras'],
      },
      {
        name: 'Fairy Tale Kingdom',
        location: 'Kotor, Montenegro',
        address: 'Dobrota, Mainska 5',
        description: 'Step into a magical world of fairy tales with enchanted castles, princess towers, and storybook adventures.',
        ageRange: '3-8 years',
        capacity: 24,
        price: 13.00,
        phone: '+382 32 123 456',
        hostName: 'Fairy Host',
        coordinates: { lat: 42.4247, lng: 18.7712 },
        rating: 4.7,
        reviewsCount: 17,
        images: [
          'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop',
        ],
        amenities: ['WiFi', 'Parking', 'Snack bar'],
      },
      {
        name: 'Dinosaur Discovery Zone',
        location: 'Tivat, Montenegro',
        address: 'Krtoli, Jadranska 12',
        description: 'Roar into the prehistoric world! A dinosaur-themed playroom with fossils, excavation sites, and Jurassic adventures.',
        ageRange: '4-10 years',
        capacity: 27,
        price: 15.00,
        phone: '+382 32 234 567',
        hostName: 'Dino Host',
        coordinates: { lat: 42.4344, lng: 18.6961 },
        rating: 4.8,
        reviewsCount: 23,
        images: [
          'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
        ],
        amenities: ['WiFi', 'Parking', 'Security cameras'],
      },
      {
        name: 'Underwater Aquarium Playroom',
        location: 'Podgorica, Montenegro',
        address: 'Blok 5, Vojvode Maša Đurovića 22',
        description: 'Dive deep into an underwater world with ocean themes, sea creatures, and marine adventures. Perfect for little explorers!',
        ageRange: '3-9 years',
        capacity: 25,
        price: 14.00,
        phone: '+382 20 345 678',
        hostName: 'Aqua Host',
        coordinates: { lat: 42.4304, lng: 19.2594 },
        rating: 4.6,
        reviewsCount: 20,
        images: [
          'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
        ],
        amenities: ['WiFi', 'Parking', 'Snack bar'],
      },
      {
        name: 'Superhero Training Academy',
        location: 'Budva, Montenegro',
        address: 'Petrovac, Obala 3',
        description: 'Unleash your inner superhero! A playroom with obstacle courses, hero costumes, and action-packed adventures.',
        ageRange: '5-13 years',
        capacity: 32,
        price: 18.00,
        phone: '+382 33 456 789',
        hostName: 'Hero Host',
        coordinates: { lat: 42.2864, lng: 18.8500 },
        rating: 4.9,
        reviewsCount: 26,
        images: [
          'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
        ],
        amenities: ['WiFi', 'Parking', 'Security cameras', 'Snack bar'],
      },
      {
        name: 'Farm & Animal Friends',
        location: 'Nikšić, Montenegro',
        address: 'Centar, Njegoševa 10',
        description: 'A farm-themed playroom with animal friends, barn structures, and countryside adventures. Perfect for animal lovers!',
        ageRange: '2-8 years',
        capacity: 23,
        price: 12.00,
        phone: '+382 40 567 890',
        hostName: 'Farm Host',
        coordinates: { lat: 42.7731, lng: 18.9445 },
        rating: 4.7,
        reviewsCount: 15,
        images: [
          'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
        ],
        amenities: ['WiFi', 'Parking', 'Snack bar'],
      },
    ];

    const createdPlayrooms = [];

    for (const playroom of testPlayrooms) {
      // Check if playroom already exists (skip if exists)
      const existing = await sql`
        SELECT id FROM playrooms WHERE name = ${playroom.name} AND user_id = ${userId} LIMIT 1
      `;
      
      if (existing.length > 0) {
        console.log(`Playroom "${playroom.name}" already exists, skipping...`);
        continue;
      }

      // Insert playroom
      const playroomResult = await sql`
        INSERT INTO playrooms (
          user_id, name, location, address, description, age_range, capacity, price, phone, host_name,
          coordinates_lat, coordinates_lng, status, rating, reviews_count
        )
        VALUES (
          ${userId}, ${playroom.name}, ${playroom.location}, ${playroom.address}, ${playroom.description},
          ${playroom.ageRange}, ${playroom.capacity}, ${playroom.price}, ${playroom.phone}, ${playroom.hostName},
          ${playroom.coordinates.lat}, ${playroom.coordinates.lng}, 'approved',
          ${playroom.rating}, ${playroom.reviewsCount}
        )
        RETURNING id
      `;

      const playroomId = playroomResult[0].id;

      // Insert images
      for (let i = 0; i < playroom.images.length; i++) {
        await sql`
          INSERT INTO playroom_images (playroom_id, image_url, image_order)
          VALUES (${playroomId}, ${playroom.images[i]}, ${i})
        `;
      }

      // Insert amenities
      for (const amenity of playroom.amenities) {
        await sql`
          INSERT INTO playroom_amenities (playroom_id, amenity_type)
          VALUES (${playroomId}, ${amenity})
        `;
      }

      createdPlayrooms.push({ id: playroomId, name: playroom.name });
    }

    return Response.json({
      success: true,
      message: `Created ${createdPlayrooms.length} playrooms`,
      playrooms: createdPlayrooms,
    }, { status: 201 });

  } catch (error) {
    console.error("Error seeding playrooms:", error);
    return Response.json(
      {
        error: "Failed to seed playrooms",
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

