-- MIM Digital Studio admin database schema
CREATE TABLE IF NOT EXISTS admin_sessions (
 token_hash TEXT PRIMARY KEY,
 email TEXT NOT NULL,
 name TEXT,
 picture TEXT,
 expires_at INTEGER NOT NULL,
 created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expiry ON admin_sessions(expires_at);
CREATE TABLE IF NOT EXISTS content_items (
 collection TEXT NOT NULL,
 id TEXT NOT NULL,
 data_json TEXT NOT NULL,
 created_at INTEGER NOT NULL,
 updated_at INTEGER NOT NULL,
 PRIMARY KEY(collection,id)
);
CREATE INDEX IF NOT EXISTS idx_content_collection_updated ON content_items(collection,updated_at DESC);
