-- Favorites table
CREATE TABLE IF NOT EXISTS favorites (
  id SERIAL PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
  playroom_id INTEGER NOT NULL REFERENCES playrooms(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, playroom_id)
);

-- Index for better performance
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_playroom_id ON favorites(playroom_id);
CREATE INDEX IF NOT EXISTS idx_favorites_user_playroom ON favorites(user_id, playroom_id);

