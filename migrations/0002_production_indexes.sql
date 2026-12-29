-- PM SHRI Model School, Halol — Cloudflare D1 Production Indexes (12 Indexes)

CREATE INDEX IF NOT EXISTS idx_admin_users_email ON admin_users(email);
CREATE INDEX IF NOT EXISTS idx_events_start_date ON events(start_date DESC);
CREATE INDEX IF NOT EXISTS idx_events_published_category ON events(published, category);
CREATE INDEX IF NOT EXISTS idx_albums_year_published ON albums(year DESC, published);
CREATE INDEX IF NOT EXISTS idx_media_assets_album_approved ON media_assets(album_id, approved);
CREATE INDEX IF NOT EXISTS idx_videos_year_published ON videos(year DESC, published);
CREATE INDEX IF NOT EXISTS idx_staff_approved_dept ON staff_profiles(approved, department_en);
CREATE INDEX IF NOT EXISTS idx_notices_pinned_date ON notices(published, pinned DESC, published_date DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_contact_status_date ON contact_submissions(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_board_results_year_grade ON board_results(academic_year DESC, grade, stream);
CREATE INDEX IF NOT EXISTS idx_school_forms_cat_published ON school_forms(published, category, updated_date DESC);
