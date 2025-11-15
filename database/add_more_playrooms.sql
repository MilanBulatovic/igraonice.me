-- Add more playrooms directly to database
-- This script adds 8 more playrooms with images

-- First, get a user_id (use existing user or create one)
DO $$
DECLARE
    v_user_id TEXT;
BEGIN
    -- Get first available user
    SELECT id INTO v_user_id FROM users LIMIT 1;
    
    -- If no user exists, create a test user
    IF v_user_id IS NULL THEN
        v_user_id := gen_random_uuid()::TEXT;
        INSERT INTO users (id, email, name, created_at, updated_at)
        VALUES (v_user_id, 'test@playbnb.com', 'Test User', NOW(), NOW());
    END IF;

    -- Playroom 1: Adventure Playground
    INSERT INTO playrooms (
        user_id, name, location, address, description, age_range, capacity, price, phone, host_name,
        coordinates_lat, coordinates_lng, status, rating, reviews_count
    ) VALUES (
        v_user_id,
        'Adventure Playground',
        'Podgorica, Montenegro',
        'Bulevar Svetog Petra Cetinjskog 123',
        'A spacious indoor playground with climbing walls, ball pits, and interactive games. Perfect for active kids who love to explore and play.',
        '3-12 years',
        30,
        15.00,
        '+382 20 123 456',
        'Adventure Host',
        42.4304,
        19.2594,
        'approved',
        4.8,
        24
    ) ON CONFLICT DO NOTHING;

    -- Add images for Adventure Playground
    INSERT INTO playroom_images (playroom_id, image_url, image_order)
    SELECT id, 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop', 0
    FROM playrooms WHERE name = 'Adventure Playground' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_images (playroom_id, image_url, image_order)
    SELECT id, 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop', 1
    FROM playrooms WHERE name = 'Adventure Playground' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_images (playroom_id, image_url, image_order)
    SELECT id, 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop', 2
    FROM playrooms WHERE name = 'Adventure Playground' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    -- Add amenities
    INSERT INTO playroom_amenities (playroom_id, amenity_type)
    SELECT id, 'WiFi' FROM playrooms WHERE name = 'Adventure Playground' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_amenities (playroom_id, amenity_type)
    SELECT id, 'Parking' FROM playrooms WHERE name = 'Adventure Playground' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_amenities (playroom_id, amenity_type)
    SELECT id, 'Security cameras' FROM playrooms WHERE name = 'Adventure Playground' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    -- Playroom 2: Creative Kids Studio
    INSERT INTO playrooms (
        user_id, name, location, address, description, age_range, capacity, price, phone, host_name,
        coordinates_lat, coordinates_lng, status, rating, reviews_count
    ) VALUES (
        v_user_id,
        'Creative Kids Studio',
        'Budva, Montenegro',
        'Njegoševa 45',
        'An artistic playroom with craft stations, painting areas, and creative workshops. Ideal for children who love arts and crafts.',
        '4-10 years',
        20,
        12.00,
        '+382 33 234 567',
        'Creative Host',
        42.2864,
        18.8500,
        'approved',
        4.6,
        18
    ) ON CONFLICT DO NOTHING;

    INSERT INTO playroom_images (playroom_id, image_url, image_order)
    SELECT id, 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop', 0
    FROM playrooms WHERE name = 'Creative Kids Studio' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_images (playroom_id, image_url, image_order)
    SELECT id, 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop', 1
    FROM playrooms WHERE name = 'Creative Kids Studio' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_amenities (playroom_id, amenity_type)
    SELECT id, 'WiFi' FROM playrooms WHERE name = 'Creative Kids Studio' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_amenities (playroom_id, amenity_type)
    SELECT id, 'Snack bar' FROM playrooms WHERE name = 'Creative Kids Studio' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    -- Playroom 3: Little Explorers Zone
    INSERT INTO playrooms (
        user_id, name, location, address, description, age_range, capacity, price, phone, host_name,
        coordinates_lat, coordinates_lng, status, rating, reviews_count
    ) VALUES (
        v_user_id,
        'Little Explorers Zone',
        'Kotor, Montenegro',
        'Stari Grad 12',
        'A themed playroom with educational toys, puzzles, and learning stations. Great for curious minds and early development.',
        '2-8 years',
        25,
        10.00,
        '+382 32 345 678',
        'Explorer Host',
        42.4247,
        18.7712,
        'approved',
        4.9,
        31
    ) ON CONFLICT DO NOTHING;

    INSERT INTO playroom_images (playroom_id, image_url, image_order)
    SELECT id, 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop', 0
    FROM playrooms WHERE name = 'Little Explorers Zone' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_images (playroom_id, image_url, image_order)
    SELECT id, 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop', 1
    FROM playrooms WHERE name = 'Little Explorers Zone' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_amenities (playroom_id, amenity_type)
    SELECT id, 'WiFi' FROM playrooms WHERE name = 'Little Explorers Zone' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_amenities (playroom_id, amenity_type)
    SELECT id, 'Parking' FROM playrooms WHERE name = 'Little Explorers Zone' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    -- Playroom 4: Sports & Games Arena
    INSERT INTO playrooms (
        user_id, name, location, address, description, age_range, capacity, price, phone, host_name,
        coordinates_lat, coordinates_lng, status, rating, reviews_count
    ) VALUES (
        v_user_id,
        'Sports & Games Arena',
        'Tivat, Montenegro',
        'Obala bb',
        'A large playroom with sports equipment, board games, and team activities. Perfect for active playdates and group events.',
        '5-14 years',
        35,
        18.00,
        '+382 32 456 789',
        'Sports Host',
        42.4344,
        18.6961,
        'approved',
        4.7,
        22
    ) ON CONFLICT DO NOTHING;

    INSERT INTO playroom_images (playroom_id, image_url, image_order)
    SELECT id, 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop', 0
    FROM playrooms WHERE name = 'Sports & Games Arena' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_amenities (playroom_id, amenity_type)
    SELECT id, 'WiFi' FROM playrooms WHERE name = 'Sports & Games Arena' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_amenities (playroom_id, amenity_type)
    SELECT id, 'Parking' FROM playrooms WHERE name = 'Sports & Games Arena' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    -- Playroom 5: Magic Castle Playroom
    INSERT INTO playrooms (
        user_id, name, location, address, description, age_range, capacity, price, phone, host_name,
        coordinates_lat, coordinates_lng, status, rating, reviews_count
    ) VALUES (
        v_user_id,
        'Magic Castle Playroom',
        'Podgorica, Montenegro',
        'Slobode 78',
        'A fantasy-themed playroom with castle structures, dress-up areas, and imaginative play zones. Every child becomes a prince or princess!',
        '3-9 years',
        28,
        14.00,
        '+382 20 567 890',
        'Magic Host',
        42.4304,
        19.2594,
        'approved',
        4.8,
        27
    ) ON CONFLICT DO NOTHING;

    INSERT INTO playroom_images (playroom_id, image_url, image_order)
    SELECT id, 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop', 0
    FROM playrooms WHERE name = 'Magic Castle Playroom' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_amenities (playroom_id, amenity_type)
    SELECT id, 'WiFi' FROM playrooms WHERE name = 'Magic Castle Playroom' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_amenities (playroom_id, amenity_type)
    SELECT id, 'Parking' FROM playrooms WHERE name = 'Magic Castle Playroom' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    -- Playroom 6: Science Lab for Kids
    INSERT INTO playrooms (
        user_id, name, location, address, description, age_range, capacity, price, phone, host_name,
        coordinates_lat, coordinates_lng, status, rating, reviews_count
    ) VALUES (
        v_user_id,
        'Science Lab for Kids',
        'Budva, Montenegro',
        'Mediteranska 15',
        'An educational playroom with science experiments, microscopes, and hands-on learning activities. Spark curiosity and love for science!',
        '6-12 years',
        22,
        16.00,
        '+382 33 678 901',
        'Science Host',
        42.2864,
        18.8500,
        'approved',
        4.9,
        19
    ) ON CONFLICT DO NOTHING;

    INSERT INTO playroom_images (playroom_id, image_url, image_order)
    SELECT id, 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop', 0
    FROM playrooms WHERE name = 'Science Lab for Kids' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_amenities (playroom_id, amenity_type)
    SELECT id, 'WiFi' FROM playrooms WHERE name = 'Science Lab for Kids' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_amenities (playroom_id, amenity_type)
    SELECT id, 'Security cameras' FROM playrooms WHERE name = 'Science Lab for Kids' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    -- Playroom 7: Music & Dance Studio
    INSERT INTO playrooms (
        user_id, name, location, address, description, age_range, capacity, price, phone, host_name,
        coordinates_lat, coordinates_lng, status, rating, reviews_count
    ) VALUES (
        v_user_id,
        'Music & Dance Studio',
        'Kotor, Montenegro',
        'Trg od Oružja 3',
        'A vibrant playroom with musical instruments, dance floor, and performance area. Perfect for little musicians and dancers.',
        '4-12 years',
        24,
        13.00,
        '+382 32 789 012',
        'Music Host',
        42.4247,
        18.7712,
        'approved',
        4.7,
        16
    ) ON CONFLICT DO NOTHING;

    INSERT INTO playroom_images (playroom_id, image_url, image_order)
    SELECT id, 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop', 0
    FROM playrooms WHERE name = 'Music & Dance Studio' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_amenities (playroom_id, amenity_type)
    SELECT id, 'WiFi' FROM playrooms WHERE name = 'Music & Dance Studio' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_amenities (playroom_id, amenity_type)
    SELECT id, 'Snack bar' FROM playrooms WHERE name = 'Music & Dance Studio' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    -- Playroom 8: Nature & Garden Playroom
    INSERT INTO playrooms (
        user_id, name, location, address, description, age_range, capacity, price, phone, host_name,
        coordinates_lat, coordinates_lng, status, rating, reviews_count
    ) VALUES (
        v_user_id,
        'Nature & Garden Playroom',
        'Tivat, Montenegro',
        'Bokeška 22',
        'An eco-friendly playroom with plant areas, nature exploration stations, and outdoor-inspired activities. Connect with nature!',
        '3-10 years',
        26,
        11.00,
        '+382 32 890 123',
        'Nature Host',
        42.4344,
        18.6961,
        'approved',
        4.6,
        14
    ) ON CONFLICT DO NOTHING;

    INSERT INTO playroom_images (playroom_id, image_url, image_order)
    SELECT id, 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop', 0
    FROM playrooms WHERE name = 'Nature & Garden Playroom' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_amenities (playroom_id, amenity_type)
    SELECT id, 'WiFi' FROM playrooms WHERE name = 'Nature & Garden Playroom' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

    INSERT INTO playroom_amenities (playroom_id, amenity_type)
    SELECT id, 'Parking' FROM playrooms WHERE name = 'Nature & Garden Playroom' AND user_id = v_user_id
    ON CONFLICT DO NOTHING;

END $$;

