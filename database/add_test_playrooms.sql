-- Add test playrooms with images for pagination testing
-- Note: Replace 'test-user-id' with an actual user_id from your database

-- First, let's get or create a test user (if needed)
-- You can check existing users with: SELECT id, email FROM users LIMIT 1;

-- Playroom 1: Adventure Playground
INSERT INTO playrooms (
  user_id, name, location, address, description, age_range, capacity, price, phone, host_name,
  coordinates_lat, coordinates_lng, status, rating, reviews_count
) VALUES (
  (SELECT id FROM users LIMIT 1), -- Use first available user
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
) RETURNING id;

-- Add images for Playroom 1
INSERT INTO playroom_images (playroom_id, image_url, image_order)
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Adventure Playground' LIMIT 1),
  'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
  0
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Adventure Playground' LIMIT 1),
  'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop',
  1
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Adventure Playground' LIMIT 1),
  'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
  2;

-- Add amenities for Playroom 1
INSERT INTO playroom_amenities (playroom_id, amenity_type)
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Adventure Playground' LIMIT 1),
  'WiFi'
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Adventure Playground' LIMIT 1),
  'Parking'
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Adventure Playground' LIMIT 1),
  'Security cameras';

-- Playroom 2: Creative Kids Studio
INSERT INTO playrooms (
  user_id, name, location, address, description, age_range, capacity, price, phone, host_name,
  coordinates_lat, coordinates_lng, status, rating, reviews_count
) VALUES (
  (SELECT id FROM users LIMIT 1),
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
) RETURNING id;

-- Add images for Playroom 2
INSERT INTO playroom_images (playroom_id, image_url, image_order)
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Creative Kids Studio' LIMIT 1),
  'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
  0
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Creative Kids Studio' LIMIT 1),
  'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop',
  1;

-- Add amenities for Playroom 2
INSERT INTO playroom_amenities (playroom_id, amenity_type)
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Creative Kids Studio' LIMIT 1),
  'WiFi'
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Creative Kids Studio' LIMIT 1),
  'Snack bar';

-- Playroom 3: Little Explorers Zone
INSERT INTO playrooms (
  user_id, name, location, address, description, age_range, capacity, price, phone, host_name,
  coordinates_lat, coordinates_lng, status, rating, reviews_count
) VALUES (
  (SELECT id FROM users LIMIT 1),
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
) RETURNING id;

-- Add images for Playroom 3
INSERT INTO playroom_images (playroom_id, image_url, image_order)
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Little Explorers Zone' LIMIT 1),
  'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
  0
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Little Explorers Zone' LIMIT 1),
  'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
  1
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Little Explorers Zone' LIMIT 1),
  'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop',
  2;

-- Add amenities for Playroom 3
INSERT INTO playroom_amenities (playroom_id, amenity_type)
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Little Explorers Zone' LIMIT 1),
  'WiFi'
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Little Explorers Zone' LIMIT 1),
  'Parking'
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Little Explorers Zone' LIMIT 1),
  'Security cameras'
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Little Explorers Zone' LIMIT 1),
  'Snack bar';

-- Playroom 4: Sports & Games Arena
INSERT INTO playrooms (
  user_id, name, location, address, description, age_range, capacity, price, phone, host_name,
  coordinates_lat, coordinates_lng, status, rating, reviews_count
) VALUES (
  (SELECT id FROM users LIMIT 1),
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
) RETURNING id;

-- Add images for Playroom 4
INSERT INTO playroom_images (playroom_id, image_url, image_order)
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Sports & Games Arena' LIMIT 1),
  'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop',
  0
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Sports & Games Arena' LIMIT 1),
  'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
  1;

-- Add amenities for Playroom 4
INSERT INTO playroom_amenities (playroom_id, amenity_type)
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Sports & Games Arena' LIMIT 1),
  'WiFi'
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Sports & Games Arena' LIMIT 1),
  'Parking'
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Sports & Games Arena' LIMIT 1),
  'Snack bar';

-- Playroom 5: Magic Castle Playroom
INSERT INTO playrooms (
  user_id, name, location, address, description, age_range, capacity, price, phone, host_name,
  coordinates_lat, coordinates_lng, status, rating, reviews_count
) VALUES (
  (SELECT id FROM users LIMIT 1),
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
) RETURNING id;

-- Add images for Playroom 5
INSERT INTO playroom_images (playroom_id, image_url, image_order)
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Magic Castle Playroom' LIMIT 1),
  'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
  0
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Magic Castle Playroom' LIMIT 1),
  'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
  1
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Magic Castle Playroom' LIMIT 1),
  'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop',
  2;

-- Add amenities for Playroom 5
INSERT INTO playroom_amenities (playroom_id, amenity_type)
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Magic Castle Playroom' LIMIT 1),
  'WiFi'
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Magic Castle Playroom' LIMIT 1),
  'Parking'
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Magic Castle Playroom' LIMIT 1),
  'Security cameras';

-- Playroom 6: Science Lab for Kids
INSERT INTO playrooms (
  user_id, name, location, address, description, age_range, capacity, price, phone, host_name,
  coordinates_lat, coordinates_lng, status, rating, reviews_count
) VALUES (
  (SELECT id FROM users LIMIT 1),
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
) RETURNING id;

-- Add images for Playroom 6
INSERT INTO playroom_images (playroom_id, image_url, image_order)
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Science Lab for Kids' LIMIT 1),
  'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
  0
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Science Lab for Kids' LIMIT 1),
  'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
  1;

-- Add amenities for Playroom 6
INSERT INTO playroom_amenities (playroom_id, amenity_type)
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Science Lab for Kids' LIMIT 1),
  'WiFi'
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Science Lab for Kids' LIMIT 1),
  'Security cameras';

-- Playroom 7: Music & Dance Studio
INSERT INTO playrooms (
  user_id, name, location, address, description, age_range, capacity, price, phone, host_name,
  coordinates_lat, coordinates_lng, status, rating, reviews_count
) VALUES (
  (SELECT id FROM users LIMIT 1),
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
) RETURNING id;

-- Add images for Playroom 7
INSERT INTO playroom_images (playroom_id, image_url, image_order)
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Music & Dance Studio' LIMIT 1),
  'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop',
  0
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Music & Dance Studio' LIMIT 1),
  'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop',
  1
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Music & Dance Studio' LIMIT 1),
  'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
  2;

-- Add amenities for Playroom 7
INSERT INTO playroom_amenities (playroom_id, amenity_type)
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Music & Dance Studio' LIMIT 1),
  'WiFi'
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Music & Dance Studio' LIMIT 1),
  'Parking'
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Music & Dance Studio' LIMIT 1),
  'Snack bar';

-- Playroom 8: Nature & Garden Playroom
INSERT INTO playrooms (
  user_id, name, location, address, description, age_range, capacity, price, phone, host_name,
  coordinates_lat, coordinates_lng, status, rating, reviews_count
) VALUES (
  (SELECT id FROM users LIMIT 1),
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
) RETURNING id;

-- Add images for Playroom 8
INSERT INTO playroom_images (playroom_id, image_url, image_order)
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Nature & Garden Playroom' LIMIT 1),
  'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop',
  0
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Nature & Garden Playroom' LIMIT 1),
  'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&h=600&fit=crop',
  1;

-- Add amenities for Playroom 8
INSERT INTO playroom_amenities (playroom_id, amenity_type)
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Nature & Garden Playroom' LIMIT 1),
  'WiFi'
UNION ALL
SELECT 
  (SELECT id FROM playrooms WHERE name = 'Nature & Garden Playroom' LIMIT 1),
  'Parking';

