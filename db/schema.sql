CREATE TABLE IF NOT EXISTS photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  storage_key TEXT NOT NULL,
  content_hash TEXT,
  caption TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE photos ADD COLUMN IF NOT EXISTS content_hash TEXT;

CREATE INDEX IF NOT EXISTS photos_user_id_created_at_idx
  ON photos (user_id, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS photos_user_id_content_hash_idx
  ON photos (user_id, content_hash);
