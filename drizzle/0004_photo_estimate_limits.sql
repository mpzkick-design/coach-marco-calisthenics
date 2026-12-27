CREATE TABLE IF NOT EXISTS photo_estimate_limits (
  site_user_id TEXT NOT NULL,
  day TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (site_user_id, day)
);
