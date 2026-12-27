CREATE TABLE premium_gifts (
 email TEXT PRIMARY KEY NOT NULL,
 site_user_id TEXT UNIQUE,
 active INTEGER NOT NULL DEFAULT 1,
 granted_at TEXT NOT NULL,
 granted_by TEXT NOT NULL,
 revoked_at TEXT,
 revoked_by TEXT
);
