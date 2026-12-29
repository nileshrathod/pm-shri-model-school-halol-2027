-- PM SHRI Model School, Halol — Cloudflare D1 Initial Schema (12 Tables)
-- UDISE: 24170308307

CREATE TABLE IF NOT EXISTS school_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  settings_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'content_admin', 'editor')),
  password_hash TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  title_en TEXT NOT NULL,
  title_gu TEXT NOT NULL DEFAULT '',
  summary_en TEXT NOT NULL DEFAULT '',
  summary_gu TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  description_gu TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  time_range TEXT,
  location_en TEXT NOT NULL DEFAULT '',
  location_gu TEXT NOT NULL DEFAULT '',
  school_status TEXT NOT NULL DEFAULT 'open' CHECK (school_status IN ('open', 'closed', 'half_day')),
  published INTEGER NOT NULL DEFAULT 1,
  linked_album_id TEXT,
  linked_video_id TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS albums (
  id TEXT PRIMARY KEY,
  title_en TEXT NOT NULL,
  title_gu TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  description_gu TEXT NOT NULL DEFAULT '',
  year INTEGER NOT NULL,
  category TEXT NOT NULL,
  cover_image_url TEXT NOT NULL DEFAULT '',
  cover_visual_theme TEXT,
  event_date TEXT NOT NULL,
  published INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS media_assets (
  id TEXT PRIMARY KEY,
  album_id TEXT NOT NULL,
  url TEXT NOT NULL DEFAULT '',
  caption_en TEXT NOT NULL DEFAULT '',
  caption_gu TEXT NOT NULL DEFAULT '',
  photographer TEXT,
  date_taken TEXT,
  approved INTEGER NOT NULL DEFAULT 0,
  downloadable INTEGER NOT NULL DEFAULT 1,
  is_visual_card INTEGER NOT NULL DEFAULT 0,
  visual_theme TEXT,
  FOREIGN KEY (album_id) REFERENCES albums(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS videos (
  id TEXT PRIMARY KEY,
  title_en TEXT NOT NULL,
  title_gu TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  description_gu TEXT NOT NULL DEFAULT '',
  youtube_url TEXT NOT NULL,
  youtube_id TEXT NOT NULL DEFAULT '',
  video_type TEXT NOT NULL DEFAULT 'video' CHECK (video_type IN ('video', 'short', 'playlist', 'channel')),
  category TEXT NOT NULL DEFAULT 'General',
  channel_name TEXT NOT NULL DEFAULT 'PMSHRI MODEL SCHOOL HALOL',
  year INTEGER NOT NULL,
  published_date TEXT NOT NULL,
  published INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS staff_profiles (
  id TEXT PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_gu TEXT NOT NULL DEFAULT '',
  designation_en TEXT NOT NULL DEFAULT '',
  designation_gu TEXT NOT NULL DEFAULT '',
  department_en TEXT NOT NULL DEFAULT '',
  department_gu TEXT NOT NULL DEFAULT '',
  qualifications_en TEXT NOT NULL DEFAULT '',
  qualifications_gu TEXT NOT NULL DEFAULT '',
  qualifications_verified INTEGER NOT NULL DEFAULT 0,
  bio_en TEXT NOT NULL DEFAULT '',
  bio_gu TEXT NOT NULL DEFAULT '',
  email TEXT,
  show_email_publicly INTEGER NOT NULL DEFAULT 0,
  joining_year TEXT,
  approved INTEGER NOT NULL DEFAULT 0,
  avatar_initials TEXT NOT NULL DEFAULT 'ST'
);

CREATE TABLE IF NOT EXISTS notices (
  id TEXT PRIMARY KEY,
  title_en TEXT NOT NULL,
  title_gu TEXT NOT NULL DEFAULT '',
  body_en TEXT NOT NULL DEFAULT '',
  body_gu TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'general',
  published_date TEXT NOT NULL,
  expiry_date TEXT,
  pinned INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1,
  attachment_url TEXT,
  attachment_label_en TEXT,
  attachment_label_gu TEXT,
  reference_number TEXT
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  timestamp TEXT NOT NULL,
  actor_email TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  summary TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS contact_submissions (
  id TEXT PRIMARY KEY,
  sender_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed')),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS board_results (
  id TEXT PRIMARY KEY,
  academic_year TEXT NOT NULL,
  grade TEXT NOT NULL CHECK (grade IN ('Class 10', 'Class 12')),
  stream TEXT NOT NULL CHECK (stream IN ('General', 'Science', 'Commerce', 'Arts')),
  appeared_count INTEGER,
  passed_count INTEGER,
  pass_percentage REAL,
  distinction_count INTEGER,
  first_class_count INTEGER,
  verified INTEGER NOT NULL DEFAULT 0,
  notes_en TEXT NOT NULL DEFAULT '',
  notes_gu TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS school_forms (
  id TEXT PRIMARY KEY,
  title_en TEXT NOT NULL,
  title_gu TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  description_gu TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'General',
  file_type TEXT NOT NULL DEFAULT 'PDF' CHECK (file_type IN ('PDF', 'Word', 'External')),
  file_url TEXT NOT NULL,
  updated_date TEXT NOT NULL,
  published INTEGER NOT NULL DEFAULT 1,
  academic_year TEXT NOT NULL DEFAULT '2026-27'
);
