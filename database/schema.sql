-- Playbnb Database Schema

-- Note: Users are stored in auth_users table (created by Auth.js adapter)
-- This schema only defines application-specific tables

-- Playrooms table
CREATE TABLE IF NOT EXISTS playrooms (
  id SERIAL PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  address TEXT NOT NULL,
  description TEXT NOT NULL,
  age_range TEXT NOT NULL,
  capacity INTEGER NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  phone TEXT NOT NULL,
  host_name TEXT NOT NULL,
  coordinates_lat DECIMAL(10, 8),
  coordinates_lng DECIMAL(11, 8),
  rating DECIMAL(3, 2) DEFAULT 0,
  reviews_count INTEGER DEFAULT 0,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Playroom images table
CREATE TABLE IF NOT EXISTS playroom_images (
  id SERIAL PRIMARY KEY,
  playroom_id INTEGER NOT NULL REFERENCES playrooms(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  image_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Playroom amenities table
CREATE TABLE IF NOT EXISTS playroom_amenities (
  id SERIAL PRIMARY KEY,
  playroom_id INTEGER NOT NULL REFERENCES playrooms(id) ON DELETE CASCADE,
  amenity_type TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  playroom_id INTEGER NOT NULL REFERENCES playrooms(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(playroom_id, user_id)
);

-- Submissions/Contact requests table
CREATE TABLE IF NOT EXISTS contact_submissions (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT,
  submission_type TEXT DEFAULT 'listing_request' CHECK (submission_type IN ('listing_request', 'general', 'support')),
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'read', 'responded', 'archived')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_playrooms_user_id ON playrooms(user_id);
CREATE INDEX IF NOT EXISTS idx_playrooms_status ON playrooms(status);
CREATE INDEX IF NOT EXISTS idx_playrooms_location ON playrooms(location);
CREATE INDEX IF NOT EXISTS idx_playroom_images_playroom_id ON playroom_images(playroom_id);
CREATE INDEX IF NOT EXISTS idx_playroom_amenities_playroom_id ON playroom_amenities(playroom_id);
CREATE INDEX IF NOT EXISTS idx_reviews_playroom_id ON reviews(playroom_id);
CREATE INDEX IF NOT EXISTS idx_contact_submissions_status ON contact_submissions(status);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_playrooms_updated_at BEFORE UPDATE ON playrooms
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contact_submissions_updated_at BEFORE UPDATE ON contact_submissions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

