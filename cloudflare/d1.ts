import { INITIAL_SCHOOL_DATA } from '../src/data/initialSchoolData';
import type {
  AdminRole,
  AdminUser,
  AuditLogEntry,
  BoardResultRecord,
  ContactInquiry,
  MediaAsset,
  PhotoAlbum,
  SchoolDataset,
  SchoolEvent,
  SchoolFormItem,
  SchoolNotice,
  SchoolSettings,
  SchoolVideo,
  StaffProfile,
} from '../src/types/school';
import type { D1Database } from './types';

let schemaInitialized = false;
let seededThisIsolate = false;

const SCHEMA_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS school_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    settings_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS admin_users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL CHECK (role IN ('super_admin', 'content_admin', 'editor')),
    password_hash TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS events (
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
  )`,
  `CREATE TABLE IF NOT EXISTS albums (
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
  )`,
  `CREATE TABLE IF NOT EXISTS media_assets (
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
  )`,
  `CREATE TABLE IF NOT EXISTS videos (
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
  )`,
  `CREATE TABLE IF NOT EXISTS staff_profiles (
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
  )`,
  `CREATE TABLE IF NOT EXISTS notices (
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
  )`,
  `CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    timestamp TEXT NOT NULL,
    actor_email TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    summary TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS contact_submissions (
    id TEXT PRIMARY KEY,
    sender_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed')),
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS board_results (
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
  )`,
  `CREATE TABLE IF NOT EXISTS school_forms (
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
  )`,
  `CREATE INDEX IF NOT EXISTS idx_admin_users_email ON admin_users(email)`,
  `CREATE INDEX IF NOT EXISTS idx_events_start_date ON events(start_date DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_events_published_category ON events(published, category)`,
  `CREATE INDEX IF NOT EXISTS idx_albums_year_published ON albums(year DESC, published)`,
  `CREATE INDEX IF NOT EXISTS idx_media_assets_album_approved ON media_assets(album_id, approved)`,
  `CREATE INDEX IF NOT EXISTS idx_videos_year_published ON videos(year DESC, published)`,
  `CREATE INDEX IF NOT EXISTS idx_staff_approved_dept ON staff_profiles(approved, department_en)`,
  `CREATE INDEX IF NOT EXISTS idx_notices_pinned_date ON notices(published, pinned DESC, published_date DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_contact_status_date ON contact_submissions(status, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_board_results_year_grade ON board_results(academic_year DESC, grade, stream)`,
  `CREATE INDEX IF NOT EXISTS idx_school_forms_cat_published ON school_forms(published, category, updated_date DESC)`,
];

export async function ensureD1Schema(db: D1Database): Promise<void> {
  if (schemaInitialized) return;
  await db.batch(SCHEMA_STATEMENTS.map((sql) => db.prepare(sql)));
  schemaInitialized = true;
}

export interface D1TableCounts {
  school_settings: number;
  events: number;
  notices: number;
  albums: number;
  media_assets: number;
  videos: number;
  board_results: number;
  school_forms: number;
  staff_profiles: number;
  contact_submissions: number;
  admin_users: number;
  audit_logs: number;
}

export const EXPECTED_SEED_COUNTS: Omit<D1TableCounts, 'contact_submissions' | 'admin_users' | 'audit_logs'> = {
  school_settings: 1,
  events: INITIAL_SCHOOL_DATA.events.length,
  notices: INITIAL_SCHOOL_DATA.notices.length,
  albums: INITIAL_SCHOOL_DATA.albums.length,
  media_assets: INITIAL_SCHOOL_DATA.mediaAssets.length,
  videos: INITIAL_SCHOOL_DATA.videos.length,
  board_results: INITIAL_SCHOOL_DATA.boardResults.length,
  school_forms: INITIAL_SCHOOL_DATA.forms.length,
  staff_profiles: INITIAL_SCHOOL_DATA.staff.length,
};

export async function getD1TableCounts(db: D1Database): Promise<D1TableCounts> {
  await ensureD1Schema(db);
  const results = await db.batch<{ c: number }>([
    db.prepare('SELECT COUNT(*) AS c FROM school_settings'),
    db.prepare('SELECT COUNT(*) AS c FROM events'),
    db.prepare('SELECT COUNT(*) AS c FROM notices'),
    db.prepare('SELECT COUNT(*) AS c FROM albums'),
    db.prepare('SELECT COUNT(*) AS c FROM media_assets'),
    db.prepare('SELECT COUNT(*) AS c FROM videos'),
    db.prepare('SELECT COUNT(*) AS c FROM board_results'),
    db.prepare('SELECT COUNT(*) AS c FROM school_forms'),
    db.prepare('SELECT COUNT(*) AS c FROM staff_profiles'),
    db.prepare('SELECT COUNT(*) AS c FROM contact_submissions'),
    db.prepare('SELECT COUNT(*) AS c FROM admin_users'),
    db.prepare('SELECT COUNT(*) AS c FROM audit_logs'),
  ]);
  const countAt = (idx: number) => Number(results[idx]?.results?.[0]?.c ?? 0);
  return {
    school_settings: countAt(0),
    events: countAt(1),
    notices: countAt(2),
    albums: countAt(3),
    media_assets: countAt(4),
    videos: countAt(5),
    board_results: countAt(6),
    school_forms: countAt(7),
    staff_profiles: countAt(8),
    contact_submissions: countAt(9),
    admin_users: countAt(10),
    audit_logs: countAt(11),
  };
}

function buildSeedStatements(
  db: D1Database,
  nowIso: string,
  includeTables?: Partial<Record<keyof typeof EXPECTED_SEED_COUNTS | 'audit_logs', boolean>>
) {
  const shouldInclude = (key: keyof typeof EXPECTED_SEED_COUNTS | 'audit_logs') =>
    includeTables ? Boolean(includeTables[key]) : true;

  const stmts = [];

  if (shouldInclude('school_settings')) {
    stmts.push(
      db
        .prepare('INSERT OR IGNORE INTO school_settings (id, settings_json, updated_at) VALUES (1, ?, ?)')
        .bind(JSON.stringify(INITIAL_SCHOOL_DATA.settings), nowIso)
    );
  }

  if (shouldInclude('events')) {
    for (const ev of INITIAL_SCHOOL_DATA.events) {
      stmts.push(
        db
          .prepare(
            `INSERT OR IGNORE INTO events
             (id, title_en, title_gu, summary_en, summary_gu, description_en, description_gu, category, start_date, end_date, time_range, location_en, location_gu, school_status, published, linked_album_id, linked_video_id, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            ev.id,
            ev.title.en,
            ev.title.gu,
            ev.summary.en,
            ev.summary.gu,
            ev.description.en,
            ev.description.gu,
            ev.category,
            ev.startDate,
            ev.endDate,
            ev.timeRange ?? null,
            ev.location.en,
            ev.location.gu,
            ev.schoolStatus,
            ev.published ? 1 : 0,
            ev.linkedAlbumId ?? null,
            ev.linkedVideoId ?? null,
            ev.createdAt
          )
      );
    }
  }

  if (shouldInclude('notices')) {
    for (const n of INITIAL_SCHOOL_DATA.notices) {
      stmts.push(
        db
          .prepare(
            `INSERT OR IGNORE INTO notices
             (id, title_en, title_gu, body_en, body_gu, category, published_date, expiry_date, pinned, published, attachment_url, attachment_label_en, attachment_label_gu, reference_number)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            n.id,
            n.title.en,
            n.title.gu,
            n.body.en,
            n.body.gu,
            n.category,
            n.publishedDate,
            n.expiryDate ?? null,
            n.pinned ? 1 : 0,
            n.published ? 1 : 0,
            n.attachmentUrl ?? null,
            n.attachmentLabel?.en ?? null,
            n.attachmentLabel?.gu ?? null,
            n.referenceNumber ?? null
          )
      );
    }
  }

  // Always seed albums before media_assets when either is included (FK integrity)
  if (shouldInclude('albums') || shouldInclude('media_assets')) {
    for (const a of INITIAL_SCHOOL_DATA.albums) {
      stmts.push(
        db
          .prepare(
            `INSERT OR IGNORE INTO albums
             (id, title_en, title_gu, description_en, description_gu, year, category, cover_image_url, cover_visual_theme, event_date, published)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            a.id,
            a.title.en,
            a.title.gu,
            a.description.en,
            a.description.gu,
            a.year,
            a.category,
            a.coverImageUrl,
            a.coverVisualTheme ?? null,
            a.eventDate,
            a.published ? 1 : 0
          )
      );
    }
  }

  if (shouldInclude('media_assets')) {
    for (const m of INITIAL_SCHOOL_DATA.mediaAssets) {
      stmts.push(
        db
          .prepare(
            `INSERT OR IGNORE INTO media_assets
             (id, album_id, url, caption_en, caption_gu, photographer, date_taken, approved, downloadable, is_visual_card, visual_theme)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            m.id,
            m.albumId,
            m.url,
            m.caption.en,
            m.caption.gu,
            m.photographer ?? null,
            m.dateTaken ?? null,
            m.approved ? 1 : 0,
            m.downloadable ? 1 : 0,
            m.isVisualCard ? 1 : 0,
            m.visualTheme ?? null
          )
      );
    }
  }

  if (shouldInclude('videos')) {
    for (const v of INITIAL_SCHOOL_DATA.videos) {
      stmts.push(
        db
          .prepare(
            `INSERT OR IGNORE INTO videos
             (id, title_en, title_gu, description_en, description_gu, youtube_url, youtube_id, video_type, category, channel_name, year, published_date, published)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            v.id,
            v.title.en,
            v.title.gu,
            v.description.en,
            v.description.gu,
            v.youtubeUrl,
            v.youtubeId,
            v.videoType,
            v.category,
            v.channelName,
            v.year,
            v.publishedDate,
            v.published ? 1 : 0
          )
      );
    }
  }

  if (shouldInclude('board_results')) {
    for (const r of INITIAL_SCHOOL_DATA.boardResults) {
      stmts.push(
        db
          .prepare(
            `INSERT OR IGNORE INTO board_results
             (id, academic_year, grade, stream, appeared_count, passed_count, pass_percentage, distinction_count, first_class_count, verified, notes_en, notes_gu)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            r.id,
            r.academicYear,
            r.grade,
            r.stream,
            r.appearedCount,
            r.passedCount,
            r.passPercentage,
            r.distinctionCount,
            r.firstClassCount,
            r.verified ? 1 : 0,
            r.notes.en,
            r.notes.gu
          )
      );
    }
  }

  if (shouldInclude('school_forms')) {
    for (const f of INITIAL_SCHOOL_DATA.forms) {
      stmts.push(
        db
          .prepare(
            `INSERT OR IGNORE INTO school_forms
             (id, title_en, title_gu, description_en, description_gu, category, file_type, file_url, updated_date, published, academic_year)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            f.id,
            f.title.en,
            f.title.gu,
            f.description.en,
            f.description.gu,
            f.category,
            f.fileType,
            f.fileUrl,
            f.updatedDate,
            f.published ? 1 : 0,
            f.academicYear
          )
      );
    }
  }

  if (shouldInclude('staff_profiles')) {
    for (const s of INITIAL_SCHOOL_DATA.staff) {
      stmts.push(
        db
          .prepare(
            `INSERT OR IGNORE INTO staff_profiles
             (id, name_en, name_gu, designation_en, designation_gu, department_en, department_gu, qualifications_en, qualifications_gu, qualifications_verified, bio_en, bio_gu, email, show_email_publicly, joining_year, approved, avatar_initials)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            s.id,
            s.name.en,
            s.name.gu,
            s.designation.en,
            s.designation.gu,
            s.department.en,
            s.department.gu,
            s.qualifications.en,
            s.qualifications.gu,
            s.qualificationsVerified ? 1 : 0,
            s.bio.en,
            s.bio.gu,
            s.email ?? null,
            s.showEmailPublicly ? 1 : 0,
            s.joiningYear ?? null,
            s.approved ? 1 : 0,
            s.avatarInitials
          )
      );
    }
  }

  if (shouldInclude('audit_logs')) {
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO audit_logs (id, timestamp, actor_email, actor_role, action, entity_type, summary)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          'aud_d1_init',
          nowIso,
          'system@pmshrihalol.edu.in',
          'super_admin',
          'INITIALIZE',
          'school_settings',
          'Auto-initialized Cloudflare D1 schema (12 tables, 12 indexes) and verified PM SHRI Model School, Halol records.'
        )
    );
  }

  return stmts;
}

export async function ensureD1Seeded(db: D1Database): Promise<void> {
  await ensureD1Schema(db);
  if (seededThisIsolate) return;

  // Check per-table counts so a partially initialized DB (e.g. settings present, content tables empty)
  // still gets healed safely without overwriting populated tables or touching admin_users.
  const counts = await getD1TableCounts(db);
  const emptyTables: Partial<Record<keyof typeof EXPECTED_SEED_COUNTS | 'audit_logs', boolean>> = {
    school_settings: counts.school_settings === 0,
    events: counts.events === 0,
    notices: counts.notices === 0,
    albums: counts.albums === 0,
    media_assets: counts.media_assets === 0,
    videos: counts.videos === 0,
    board_results: counts.board_results === 0,
    school_forms: counts.school_forms === 0,
    staff_profiles: counts.staff_profiles === 0,
    audit_logs: counts.audit_logs === 0,
  };

  const hasAnyEmpty = Object.values(emptyTables).some(Boolean);
  if (hasAnyEmpty) {
    const stmts = buildSeedStatements(db, new Date().toISOString(), emptyTables);
    if (stmts.length > 0) {
      await db.batch(stmts);
    }
  }

  seededThisIsolate = true;
}

/**
 * Safely restores any missing verified seed records across the 9 school content/settings tables
 * using INSERT OR IGNORE. Never creates duplicates, never overwrites existing valid records,
 * and never modifies admin_users or contact_submissions.
 */
export async function reconcileD1SeedData(
  db: D1Database,
  actorEmail: string,
  actorRole: AdminRole
): Promise<{ before: D1TableCounts; after: D1TableCounts; restoredCounts: Record<string, number> }> {
  const before = await getD1TableCounts(db);
  const stmts = buildSeedStatements(db, new Date().toISOString(), {
    school_settings: true,
    events: true,
    notices: true,
    albums: true,
    media_assets: true,
    videos: true,
    board_results: true,
    school_forms: true,
    staff_profiles: true,
    audit_logs: before.audit_logs === 0,
  });

  if (stmts.length > 0) {
    await db.batch(stmts);
  }

  const after = await getD1TableCounts(db);
  const restoredCounts: Record<string, number> = {};
  let totalRestored = 0;
  for (const key of Object.keys(EXPECTED_SEED_COUNTS) as Array<keyof typeof EXPECTED_SEED_COUNTS>) {
    const delta = Math.max(0, after[key] - before[key]);
    restoredCounts[key] = delta;
    totalRestored += delta;
  }

  await writeAuditLog(
    db,
    actorEmail,
    actorRole,
    'RECONCILE',
    'seed_data',
    `Safely reconciled missing seed records (restored ${totalRestored} rows; existing rows preserved; admin_users untouched).`
  );

  return { before, after, restoredCounts };
}

export async function getSettings(db: D1Database): Promise<SchoolSettings> {
  await ensureD1Seeded(db);
  const row = await db
    .prepare('SELECT settings_json FROM school_settings WHERE id = 1')
    .first<{ settings_json: string }>();

  if (!row?.settings_json) {
    return INITIAL_SCHOOL_DATA.settings;
  }
  const parsed = JSON.parse(row.settings_json) as Partial<SchoolSettings>;
  return {
    ...INITIAL_SCHOOL_DATA.settings,
    ...parsed,
    announcementTicker: {
      ...INITIAL_SCHOOL_DATA.settings.announcementTicker,
      ...(parsed.announcementTicker || {}),
    },
    welcomePopup: {
      ...INITIAL_SCHOOL_DATA.settings.welcomePopup,
      ...(parsed.welcomePopup || {}),
    },
    leadershipMessage: {
      ...INITIAL_SCHOOL_DATA.settings.leadershipMessage,
      ...(parsed.leadershipMessage || {}),
    },
  };
}

export async function saveSettingsPartial(
  db: D1Database,
  partial: Partial<SchoolSettings>
): Promise<SchoolSettings> {
  const current = await getSettings(db);
  const merged: SchoolSettings = {
    ...current,
    ...partial,
    announcementTicker: partial.announcementTicker
      ? { ...current.announcementTicker, ...partial.announcementTicker }
      : current.announcementTicker,
    welcomePopup: partial.welcomePopup
      ? { ...current.welcomePopup, ...partial.welcomePopup }
      : current.welcomePopup,
    leadershipMessage: partial.leadershipMessage
      ? { ...current.leadershipMessage, ...partial.leadershipMessage }
      : current.leadershipMessage,
  };

  await db
    .prepare(
      `INSERT INTO school_settings (id, settings_json, updated_at)
       VALUES (1, ?, ?)
       ON CONFLICT(id) DO UPDATE SET settings_json = excluded.settings_json, updated_at = excluded.updated_at`
    )
    .bind(JSON.stringify(merged), new Date().toISOString())
    .run();

  return merged;
}

export async function readPublicDataset(
  db: D1Database,
  options?: { publicOnly?: boolean }
): Promise<Omit<SchoolDataset, 'inquiries' | 'adminUsers' | 'auditLogs'>> {
  const publicOnly = options?.publicOnly ?? false;
  await ensureD1Seeded(db);
  const [settings, eventsRes, noticesRes, albumsRes, mediaRes, videosRes, resultsRes, formsRes, staffRes] =
    await Promise.all([
      getSettings(db),
      db.prepare('SELECT * FROM events ORDER BY start_date DESC').all<Record<string, unknown>>(),
      db.prepare('SELECT * FROM notices ORDER BY pinned DESC, published_date DESC').all<Record<string, unknown>>(),
      db.prepare('SELECT * FROM albums ORDER BY event_date DESC').all<Record<string, unknown>>(),
      db.prepare('SELECT * FROM media_assets').all<Record<string, unknown>>(),
      db.prepare('SELECT * FROM videos ORDER BY published_date DESC').all<Record<string, unknown>>(),
      db.prepare('SELECT * FROM board_results ORDER BY academic_year DESC, grade ASC').all<Record<string, unknown>>(),
      db.prepare('SELECT * FROM school_forms ORDER BY updated_date DESC').all<Record<string, unknown>>(),
      db.prepare('SELECT * FROM staff_profiles').all<Record<string, unknown>>(),
    ]);

  const events: SchoolEvent[] = eventsRes.results
    .map((r) => ({
      id: String(r.id),
      title: { en: String(r.title_en), gu: String(r.title_gu || '') },
      summary: { en: String(r.summary_en || ''), gu: String(r.summary_gu || '') },
      description: { en: String(r.description_en || ''), gu: String(r.description_gu || '') },
      category: String(r.category) as SchoolEvent['category'],
      startDate: String(r.start_date),
      endDate: String(r.end_date),
      timeRange: r.time_range ? String(r.time_range) : undefined,
      location: { en: String(r.location_en || ''), gu: String(r.location_gu || '') },
      schoolStatus: String(r.school_status) as SchoolEvent['schoolStatus'],
      published: Number(r.published) === 1,
      linkedAlbumId: r.linked_album_id ? String(r.linked_album_id) : undefined,
      linkedVideoId: r.linked_video_id ? String(r.linked_video_id) : undefined,
      createdAt: String(r.created_at),
    }))
    .filter((e) => (!publicOnly ? true : e.published));

  const notices: SchoolNotice[] = noticesRes.results
    .map((r) => ({
      id: String(r.id),
      title: { en: String(r.title_en), gu: String(r.title_gu || '') },
      body: { en: String(r.body_en || ''), gu: String(r.body_gu || '') },
      category: String(r.category) as SchoolNotice['category'],
      publishedDate: String(r.published_date),
      expiryDate: r.expiry_date ? String(r.expiry_date) : undefined,
      pinned: Number(r.pinned) === 1,
      published: Number(r.published) === 1,
      attachmentUrl: r.attachment_url ? String(r.attachment_url) : undefined,
      attachmentLabel:
        r.attachment_label_en || r.attachment_label_gu
          ? { en: String(r.attachment_label_en || ''), gu: String(r.attachment_label_gu || '') }
          : undefined,
      referenceNumber: r.reference_number ? String(r.reference_number) : undefined,
    }))
    .filter((n) => (!publicOnly ? true : n.published));

  const albums: PhotoAlbum[] = albumsRes.results
    .map((r) => ({
      id: String(r.id),
      title: { en: String(r.title_en), gu: String(r.title_gu || '') },
      description: { en: String(r.description_en || ''), gu: String(r.description_gu || '') },
      year: Number(r.year),
      category: String(r.category),
      coverImageUrl: String(r.cover_image_url || ''),
      coverVisualTheme: r.cover_visual_theme ? String(r.cover_visual_theme) : undefined,
      eventDate: String(r.event_date),
      published: Number(r.published) === 1,
    }))
    .filter((a) => (!publicOnly ? true : a.published));

  const mediaAssets: MediaAsset[] = mediaRes.results
    .map((r) => ({
      id: String(r.id),
      albumId: String(r.album_id),
      url: String(r.url || ''),
      caption: { en: String(r.caption_en || ''), gu: String(r.caption_gu || '') },
      photographer: r.photographer ? String(r.photographer) : undefined,
      dateTaken: r.date_taken ? String(r.date_taken) : undefined,
      approved: Number(r.approved) === 1,
      downloadable: Number(r.downloadable) === 1,
      isVisualCard: Number(r.is_visual_card) === 1,
      visualTheme: r.visual_theme ? String(r.visual_theme) : undefined,
    }))
    .filter((m) => (!publicOnly ? true : m.approved));

  const videos: SchoolVideo[] = videosRes.results
    .map((r) => ({
      id: String(r.id),
      title: { en: String(r.title_en), gu: String(r.title_gu || '') },
      description: { en: String(r.description_en || ''), gu: String(r.description_gu || '') },
      youtubeUrl: String(r.youtube_url),
      youtubeId: String(r.youtube_id || ''),
      videoType: String(r.video_type) as SchoolVideo['videoType'],
      category: String(r.category),
      channelName: String(r.channel_name),
      year: Number(r.year),
      publishedDate: String(r.published_date),
      published: Number(r.published) === 1,
    }))
    .filter((v) => (!publicOnly ? true : v.published));

  const boardResults: BoardResultRecord[] = resultsRes.results.map((r) => ({
    id: String(r.id),
    academicYear: String(r.academic_year),
    grade: String(r.grade) as BoardResultRecord['grade'],
    stream: String(r.stream) as BoardResultRecord['stream'],
    appearedCount: r.appeared_count !== null && r.appeared_count !== undefined ? Number(r.appeared_count) : null,
    passedCount: r.passed_count !== null && r.passed_count !== undefined ? Number(r.passed_count) : null,
    passPercentage: r.pass_percentage !== null && r.pass_percentage !== undefined ? Number(r.pass_percentage) : null,
    distinctionCount:
      r.distinction_count !== null && r.distinction_count !== undefined ? Number(r.distinction_count) : null,
    firstClassCount:
      r.first_class_count !== null && r.first_class_count !== undefined ? Number(r.first_class_count) : null,
    verified: Number(r.verified) === 1,
    notes: { en: String(r.notes_en || ''), gu: String(r.notes_gu || '') },
  }));

  const forms: SchoolFormItem[] = formsRes.results
    .map((r) => ({
      id: String(r.id),
      title: { en: String(r.title_en), gu: String(r.title_gu || '') },
      description: { en: String(r.description_en || ''), gu: String(r.description_gu || '') },
      category: String(r.category) as SchoolFormItem['category'],
      fileType: String(r.file_type) as SchoolFormItem['fileType'],
      fileUrl: String(r.file_url),
      updatedDate: String(r.updated_date),
      published: Number(r.published) === 1,
      academicYear: String(r.academic_year),
    }))
    .filter((f) => (!publicOnly ? true : f.published));

  const staff: StaffProfile[] = staffRes.results
    .map((r) => {
      const showEmail = Number(r.show_email_publicly) === 1;
      return {
        id: String(r.id),
        name: { en: String(r.name_en), gu: String(r.name_gu || '') },
        designation: { en: String(r.designation_en || ''), gu: String(r.designation_gu || '') },
        department: { en: String(r.department_en || ''), gu: String(r.department_gu || '') },
        qualifications: { en: String(r.qualifications_en || ''), gu: String(r.qualifications_gu || '') },
        qualificationsVerified: Number(r.qualifications_verified) === 1,
        bio: { en: String(r.bio_en || ''), gu: String(r.bio_gu || '') },
        email: !publicOnly || showEmail ? (r.email ? String(r.email) : undefined) : undefined,
        showEmailPublicly: showEmail,
        joiningYear: r.joining_year ? String(r.joining_year) : undefined,
        approved: Number(r.approved) === 1,
        avatarInitials: String(r.avatar_initials || 'ST'),
      };
    })
    .filter((s) => (!publicOnly ? true : s.approved));

  return { settings, events, notices, albums, mediaAssets, videos, boardResults, forms, staff };
}

export async function readAdminExtras(
  db: D1Database
): Promise<{ inquiries: ContactInquiry[]; adminUsers: AdminUser[]; auditLogs: AuditLogEntry[] }> {
  await ensureD1Seeded(db);
  const [inqRes, usrRes, audRes] = await Promise.all([
    db.prepare('SELECT * FROM contact_submissions ORDER BY created_at DESC').all<Record<string, unknown>>(),
    db
      .prepare('SELECT id, name, email, role, is_active, created_at FROM admin_users ORDER BY created_at DESC')
      .all<Record<string, unknown>>(),
    db.prepare('SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 200').all<Record<string, unknown>>(),
  ]);

  return {
    inquiries: inqRes.results.map((r) => ({
      id: String(r.id),
      senderName: String(r.sender_name),
      email: String(r.email),
      phone: String(r.phone || ''),
      subject: String(r.subject),
      message: String(r.message),
      status: String(r.status) as ContactInquiry['status'],
      createdAt: String(r.created_at),
    })),
    adminUsers: usrRes.results.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      email: String(r.email),
      role: String(r.role) as AdminRole,
      isActive: Number(r.is_active) === 1,
      createdAt: String(r.created_at),
    })),
    auditLogs: audRes.results.map((r) => ({
      id: String(r.id),
      timestamp: String(r.timestamp),
      actorEmail: String(r.actor_email),
      actorRole: String(r.actor_role) as AdminRole,
      action: String(r.action),
      entityType: String(r.entity_type),
      summary: String(r.summary),
    })),
  };
}

export async function writeAuditLog(
  db: D1Database,
  actorEmail: string,
  actorRole: AdminRole,
  action: string,
  entityType: string,
  summary: string
): Promise<void> {
  const id = `aud_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  await db
    .prepare(
      `INSERT INTO audit_logs (id, timestamp, actor_email, actor_role, action, entity_type, summary)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(id, new Date().toISOString(), actorEmail, actorRole, action, entityType, summary)
    .run();
}
