CREATE TABLE IF NOT EXISTS arena_profiles (
  user_id TEXT PRIMARY KEY NOT NULL,
  nickname TEXT NOT NULL,
  active INTEGER NOT NULL CHECK (active IN (0,1)),
  week_start TEXT NOT NULL,
  week_score INTEGER NOT NULL DEFAULT 0,
  month_start TEXT NOT NULL,
  month_score INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  training_level INTEGER NOT NULL DEFAULT 0 CHECK (training_level BETWEEN 0 AND 2)
);
CREATE TABLE IF NOT EXISTS arena_duels (
  code TEXT PRIMARY KEY NOT NULL,
  creator TEXT NOT NULL,
  opponent TEXT,
  created_at TEXT NOT NULL,
  expires_on TEXT NOT NULL,
  starts_on TEXT,
  ends_on TEXT,
  cancelled INTEGER NOT NULL DEFAULT 0 CHECK (cancelled IN (0,1)),
  CHECK (opponent IS NULL OR opponent <> creator)
);
CREATE INDEX IF NOT EXISTS arena_duels_creator ON arena_duels(creator,created_at);
CREATE INDEX IF NOT EXISTS arena_duels_opponent ON arena_duels(opponent,created_at);

CREATE TABLE IF NOT EXISTS arena_rewards (
  user_id TEXT PRIMARY KEY NOT NULL,
  xp INTEGER NOT NULL CHECK (xp >= 0)
);
CREATE TABLE IF NOT EXISTS arena_awards (
  user_id TEXT NOT NULL,
  award TEXT NOT NULL,
  earned_at TEXT NOT NULL,
  PRIMARY KEY (user_id, award)
);
CREATE INDEX IF NOT EXISTS arena_rank_week ON arena_profiles(active,training_level,week_start,week_score DESC);
CREATE INDEX IF NOT EXISTS arena_rank_month ON arena_profiles(active,training_level,month_start,month_score DESC);
