CREATE TABLE IF NOT EXISTS attendance_selfies (
  id TEXT PRIMARY KEY,
  attendance_id INTEGER REFERENCES attendance(id),
  image_data TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS uploaded_files (
  id TEXT PRIMARY KEY,
  sub_dir TEXT DEFAULT 'general',
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  base64_data TEXT NOT NULL,
  uploaded_by_user_id INTEGER,
  created_at TEXT NOT NULL
);
