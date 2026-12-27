CREATE TABLE premium_purchase_claims (
  site_user_id TEXT NOT NULL,
  transaction_id TEXT NOT NULL,
  verified_at TEXT NOT NULL,
  PRIMARY KEY (site_user_id, transaction_id)
);
