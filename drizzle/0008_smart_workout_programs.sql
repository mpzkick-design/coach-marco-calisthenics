CREATE TABLE IF NOT EXISTS smart_workout_programs (
  user_id TEXT PRIMARY KEY,
  revision INTEGER NOT NULL DEFAULT 1,
  payload TEXT NOT NULL
);
