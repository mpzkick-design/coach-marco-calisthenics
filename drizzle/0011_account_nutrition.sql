CREATE TABLE account_nutrition_versions (
  user_id TEXT NOT NULL,
  dataset TEXT NOT NULL CHECK (dataset IN ('diary', 'profile')),
  revision INTEGER NOT NULL CHECK (revision > 0),
  operation_id TEXT NOT NULL,
  payload TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_id, dataset, revision),
  UNIQUE (user_id, dataset, operation_id)
);
