CREATE TABLE premium_transaction_owners (
  transaction_id TEXT PRIMARY KEY NOT NULL,
  site_user_id TEXT NOT NULL,
  verified_at TEXT NOT NULL
);
CREATE INDEX premium_transaction_owners_user ON premium_transaction_owners(site_user_id);
