-- ManoReferida® Milestone 2 Initial D1 Schema (migrations/0001_init.sql)
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  google_sub TEXT UNIQUE,
  email TEXT UNIQUE,
  full_name TEXT NOT NULL,
  initials TEXT NOT NULL,
  avatar_accent TEXT NOT NULL DEFAULT '#6366f1',
  avatar_url TEXT,
  account_mode TEXT NOT NULL DEFAULT 'hiring' CHECK (account_mode IN ('hiring', 'working')),
  plan_tier TEXT NOT NULL DEFAULT 'free' CHECK (plan_tier IN ('free', 'family_pass', 'worker_pro')),
  city TEXT NOT NULL DEFAULT 'Quito · Cumbayá',
  neighborhood TEXT NOT NULL DEFAULT '',
  email_confirmed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS worker_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  username TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  initials TEXT NOT NULL,
  avatar_accent TEXT NOT NULL DEFAULT '#6366f1',
  headline TEXT NOT NULL,
  bio TEXT NOT NULL,
  primary_category TEXT NOT NULL,
  city TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  member_since_year INTEGER NOT NULL,
  years_experience INTEGER NOT NULL DEFAULT 1,
  id_verified INTEGER NOT NULL DEFAULT 0,
  selfie_video_verified INTEGER NOT NULL DEFAULT 0,
  verified_at TEXT,
  intro_video_key TEXT,
  intro_video_duration_sec INTEGER NOT NULL DEFAULT 0,
  intro_video_summary TEXT NOT NULL DEFAULT '',
  available_today INTEGER NOT NULL DEFAULT 1,
  is_pro INTEGER NOT NULL DEFAULT 0,
  referrals_count INTEGER NOT NULL DEFAULT 0,
  completed_jobs INTEGER NOT NULL DEFAULT 0,
  response_time_text TEXT NOT NULL DEFAULT 'Responde en < 1 h',
  skill_tags_json TEXT NOT NULL DEFAULT '[]',
  whatsapp_number TEXT NOT NULL DEFAULT '',
  base_rate_usd REAL NOT NULL DEFAULT 0,
  base_rate_basis TEXT NOT NULL DEFAULT 'hour',
  search_keywords_json TEXT NOT NULL DEFAULT '[]',
  promoted_pitch TEXT NOT NULL DEFAULT '',
  external_links_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS listings (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  listing_type TEXT NOT NULL CHECK (listing_type IN ('task', 'service')),
  owner_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  worker_id TEXT REFERENCES worker_profiles(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  body_text TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  city TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  posted_by_name TEXT,
  posted_by_initials TEXT,
  price_from_usd REAL,
  budget_min_usd REAL,
  budget_max_usd REAL,
  pay_basis TEXT NOT NULL DEFAULT 'project',
  schedule_text TEXT,
  urgency_text TEXT,
  delivery_text TEXT,
  deadline_text TEXT,
  source TEXT NOT NULL DEFAULT 'manoreferida',
  source_label TEXT,
  email_confirmed INTEGER NOT NULL DEFAULT 1,
  available_today INTEGER NOT NULL DEFAULT 1,
  is_pro INTEGER NOT NULL DEFAULT 0,
  applicants_count INTEGER NOT NULL DEFAULT 0,
  tags_json TEXT NOT NULL DEFAULT '[]',
  requirements_json TEXT NOT NULL DEFAULT '[]',
  responsibilities_json TEXT NOT NULL DEFAULT '[]',
  deliverables_json TEXT NOT NULL DEFAULT '[]',
  how_it_works_json TEXT NOT NULL DEFAULT '[]',
  faqs_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS before_after_pairs (
  id TEXT PRIMARY KEY,
  worker_id TEXT NOT NULL REFERENCES worker_profiles(id) ON DELETE CASCADE,
  listing_id TEXT REFERENCES listings(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  before_label TEXT NOT NULL DEFAULT 'Antes',
  after_label TEXT NOT NULL DEFAULT 'Después',
  before_media_key TEXT,
  after_media_key TEXT,
  before_gradient TEXT NOT NULL DEFAULT 'linear-gradient(135deg, #27272a, #18181b)',
  after_gradient TEXT NOT NULL DEFAULT 'linear-gradient(135deg, #312e81, #0f172a)',
  before_tags_json TEXT NOT NULL DEFAULT '[]',
  after_tags_json TEXT NOT NULL DEFAULT '[]',
  duration_text TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS referrals (
  id TEXT PRIMARY KEY,
  worker_id TEXT NOT NULL REFERENCES worker_profiles(id) ON DELETE CASCADE,
  author_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  family_name TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  comment TEXT NOT NULL,
  verified_hire INTEGER NOT NULL DEFAULT 1,
  tags_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS deals (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  listing_id TEXT REFERENCES listings(id) ON DELETE SET NULL,
  worker_id TEXT REFERENCES worker_profiles(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  counterparty_name TEXT NOT NULL,
  category TEXT NOT NULL,
  city TEXT NOT NULL,
  rate_text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'applied' CHECK (status IN ('draft', 'applied', 'interviews', 'hired', 'archived')),
  kind TEXT NOT NULL CHECK (kind IN ('task_application', 'service_inquiry')),
  target_path TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS saved_items (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL,
  item_type TEXT NOT NULL CHECK (item_type IN ('task', 'service')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, item_id)
);

CREATE TABLE IF NOT EXISTS favorite_workers (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  worker_id TEXT NOT NULL REFERENCES worker_profiles(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, worker_id)
);

CREATE TABLE IF NOT EXISTS private_notes (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  worker_id TEXT NOT NULL REFERENCES worker_profiles(id) ON DELETE CASCADE,
  note_text TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, worker_id)
);

CREATE TABLE IF NOT EXISTS search_intent_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  query_text TEXT NOT NULL,
  city TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS quota_counters (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  daily_used INTEGER NOT NULL DEFAULT 0,
  weekly_used INTEGER NOT NULL DEFAULT 0,
  viewed_today_json TEXT NOT NULL DEFAULT '[]',
  viewed_week_json TEXT NOT NULL DEFAULT '[]',
  last_reset_day TEXT NOT NULL,
  last_reset_week TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS message_threads (
  id TEXT PRIMARY KEY,
  family_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  worker_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  listing_id TEXT REFERENCES listings(id) ON DELETE SET NULL,
  context_title TEXT NOT NULL,
  scope TEXT NOT NULL DEFAULT 'direct' CHECK (scope IN ('working', 'hiring', 'direct')),
  last_message_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL REFERENCES message_threads(id) ON DELETE CASCADE,
  sender_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  read_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_listings_type_city_cat ON listings(listing_type, city, category);
CREATE INDEX IF NOT EXISTS idx_listings_worker ON listings(worker_id);
CREATE INDEX IF NOT EXISTS idx_workers_city_avail ON worker_profiles(city, available_today, is_pro);
CREATE INDEX IF NOT EXISTS idx_before_after_worker ON before_after_pairs(worker_id);
CREATE INDEX IF NOT EXISTS idx_referrals_worker ON referrals(worker_id);
CREATE INDEX IF NOT EXISTS idx_deals_user_status ON deals(user_id, status);
CREATE INDEX IF NOT EXISTS idx_messages_thread_created ON messages(thread_id, created_at);
CREATE INDEX IF NOT EXISTS idx_search_intent_user ON search_intent_logs(user_id, created_at);
