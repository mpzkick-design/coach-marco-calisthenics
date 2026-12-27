CREATE TABLE premium_subscriptions (
  subscription_id TEXT PRIMARY KEY NOT NULL,
  customer_id TEXT,
  customer_email TEXT,
  site_user_id TEXT,
  status TEXT NOT NULL,
  premium_active INTEGER NOT NULL DEFAULT 0,
  last_event_at TEXT NOT NULL,
  last_payment_at TEXT
);

CREATE INDEX idx_premium_subscriptions_email ON premium_subscriptions(customer_email);
CREATE INDEX idx_premium_subscriptions_user_id ON premium_subscriptions(site_user_id);
