import {
  hashPassword,
  isProductionAuthConfigured,
  isSameOriginMutation,
  roleAllows,
  signSessionToken,
  timingSafeEqual,
  verifyCloudflareAccessJwt,
  verifyPassword,
  verifySessionToken,
  type SessionPayload,
} from '../../cloudflare/auth';
import {
  EXPECTED_SEED_COUNTS,
  ensureD1Seeded,
  getD1TableCounts,
  readAdminExtras,
  readPublicDataset,
  reconcileD1SeedData,
  saveSettingsPartial,
  writeAuditLog,
} from '../../cloudflare/d1';
import { isR2Configured, sanitizeHex, sanitizeSafeUrl, sanitizeText } from '../../cloudflare/media';
import type { CloudflareEnv, PagesFunctionContext } from '../../cloudflare/types';
import { isValidPaletteId } from '../../src/lib/palettes';
import type { AdminRole } from '../../src/types/school';

const NO_STORE_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: NO_STORE_HEADERS });
}

async function parseJsonBody<T = Record<string, unknown>>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

async function authenticateRequest(request: Request, env: CloudflareEnv): Promise<SessionPayload | null> {
  if (!env.DB) return null;

  // 1. Optional Cloudflare Access RS256 JWT
  const cfAccess = await verifyCloudflareAccessJwt(request, env);
  if (cfAccess) {
    const superEmail = (env.ADMIN_SUPER_EMAIL || '').trim().toLowerCase();
    if (superEmail && cfAccess.email === superEmail) {
      return {
        sub: 'cf_super',
        email: cfAccess.email,
        name: 'School Super Administrator',
        role: 'super_admin',
        source: 'cf_access',
        exp: Math.floor(Date.now() / 1000) + 3600,
      };
    }
    const dbUser = await env.DB.prepare(
      'SELECT id, name, email, role, is_active FROM admin_users WHERE lower(email) = ?'
    )
      .bind(cfAccess.email)
      .first<{ id: string; name: string; email: string; role: AdminRole; is_active: number }>();

    if (dbUser && Number(dbUser.is_active) === 1) {
      return {
        sub: dbUser.id,
        email: dbUser.email,
        name: dbUser.name,
        role: dbUser.role,
        source: 'cf_access',
        exp: Math.floor(Date.now() / 1000) + 3600,
      };
    }
  }

  // 2. Bearer HMAC-SHA256 Session Token
  const authHeader = request.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const secret = (env.SESSION_SECRET || '').trim();
  if (!token || secret.length < 16) return null;

  const payload = await verifySessionToken(token, secret);
  if (!payload) return null;

  // Immediate revocation & live role re-check against D1 for D1 accounts
  if (payload.source === 'd1_user') {
    const dbUser = await env.DB.prepare(
      'SELECT id, name, email, role, is_active FROM admin_users WHERE id = ?'
    )
      .bind(payload.sub)
      .first<{ id: string; name: string; email: string; role: AdminRole; is_active: number }>();

    if (!dbUser || Number(dbUser.is_active) !== 1) {
      return null;
    }
    return {
      ...payload,
      name: dbUser.name,
      email: dbUser.email,
      role: dbUser.role,
    };
  }

  return payload;
}

export const onRequest = async (context: PagesFunctionContext): Promise<Response> => {
  const { request, env } = context;
  const method = request.method.toUpperCase();

  // Reject CORS preflights — strict same-origin API with zero wildcard CORS
  if (method === 'OPTIONS') {
    return jsonResponse({ error: 'Method Not Allowed' }, 405);
  }

  if (!isSameOriginMutation(request)) {
    return jsonResponse({ error: 'Cross-origin write rejected' }, 403);
  }

  if (!env.DB) {
    return jsonResponse(
      {
        error:
          'Cloudflare D1 binding "DB" is not connected yet. Bind your free D1 database to variable name DB in Cloudflare Pages Settings → Bindings.',
      },
      503
    );
  }

  const db = env.DB;
  await ensureD1Seeded(db);

  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api\/?/, '').replace(/\/+$/, '');
  const segments = path ? path.split('/') : [];

  try {
    // ── Public Health ──────────────────────────────────────────────────────────
    if (method === 'GET' && path === 'health') {
      return jsonResponse({
        ok: true,
        runtime: 'cloudflare-pages-d1',
        authConfigured: isProductionAuthConfigured(env),
        r2Configured: isR2Configured(env),
      });
    }

    // ── Public Bootstrap Data ──────────────────────────────────────────────────
    if (method === 'GET' && path === 'bootstrap') {
      const publicData = await readPublicDataset(db, { publicOnly: true });
      return jsonResponse({
        ...publicData,
        r2Configured: isR2Configured(env),
        authConfigured: isProductionAuthConfigured(env),
      });
    }

    // ── Public Contact Inquiry Submission ──────────────────────────────────────
    if (method === 'POST' && path === 'contact') {
      const body = await parseJsonBody<Record<string, unknown>>(request);
      if (!body) return jsonResponse({ error: 'Invalid JSON body' }, 400);

      const senderName = sanitizeText(body.senderName, 120);
      const email = sanitizeText(body.email, 160);
      const phone = sanitizeText(body.phone, 40);
      const subject = sanitizeText(body.subject, 200);
      const message = sanitizeText(body.message, 4000);

      if (!senderName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !subject || !message) {
        return jsonResponse({ error: 'Please provide a valid name, email, subject, and message.' }, 400);
      }

      const id = `inq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
      const createdAt = new Date().toISOString();

      await db
        .prepare(
          `INSERT INTO contact_submissions (id, sender_name, email, phone, subject, message, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, 'new', ?)`
        )
        .bind(id, senderName, email, phone, subject, message, createdAt)
        .run();

      return jsonResponse(
        { id, senderName, email, phone, subject, message, status: 'new', createdAt },
        201
      );
    }

    // ── Auth Status & Login ────────────────────────────────────────────────────
    if (method === 'GET' && path === 'auth/status') {
      return jsonResponse({
        authConfigured: isProductionAuthConfigured(env),
        setupAvailable: false,
        r2Configured: isR2Configured(env),
      });
    }

    if (method === 'GET' && path === 'auth/me') {
      const session = await authenticateRequest(request, env);
      if (!session) return jsonResponse({ authenticated: false }, 401);
      return jsonResponse({
        authenticated: true,
        user: {
          id: session.sub,
          email: session.email,
          name: session.name,
          role: session.role,
        },
      });
    }

    if (method === 'POST' && path === 'auth/login') {
      if (!isProductionAuthConfigured(env)) {
        return jsonResponse(
          {
            error:
              'Admin authentication is not yet configured. Add SESSION_SECRET (16+ chars), ADMIN_SUPER_EMAIL, and ADMIN_SUPER_PASSWORD (10+ chars) as encrypted Secrets in Cloudflare Pages Settings.',
          },
          503
        );
      }

      const body = await parseJsonBody<{ email?: string; password?: string }>(request);
      const email = sanitizeText(body?.email, 160).toLowerCase();
      const password = typeof body?.password === 'string' ? body.password : '';
      if (!email || !password) {
        return jsonResponse({ error: 'Email and password are required.' }, 400);
      }

      const secret = (env.SESSION_SECRET || '').trim();
      const superEmail = (env.ADMIN_SUPER_EMAIL || '').trim().toLowerCase();
      const superPassword = env.ADMIN_SUPER_PASSWORD || '';

      // 1. Env Super Admin login (constant-time password check)
      const enc = new TextEncoder();
      if (
        superEmail &&
        superPassword &&
        email === superEmail &&
        timingSafeEqual(enc.encode(password), enc.encode(superPassword))
      ) {
        const token = await signSessionToken(
          {
            sub: 'env_super',
            email: superEmail,
            name: 'School Super Administrator',
            role: 'super_admin',
            source: 'env_super',
          },
          secret
        );
        return jsonResponse({
          token,
          user: { id: 'env_super', email: superEmail, name: 'School Super Administrator', role: 'super_admin' },
        });
      }

      // 2. D1 Admin User login (PBKDF2-SHA256 verified)
      const dbUser = await db
        .prepare('SELECT id, name, email, role, password_hash, is_active FROM admin_users WHERE lower(email) = ?')
        .bind(email)
        .first<{
          id: string;
          name: string;
          email: string;
          role: AdminRole;
          password_hash: string;
          is_active: number;
        }>();

      if (!dbUser || Number(dbUser.is_active) !== 1) {
        return jsonResponse({ error: 'Invalid credentials or account disabled.' }, 401);
      }

      const valid = await verifyPassword(password, dbUser.password_hash);
      if (!valid) {
        return jsonResponse({ error: 'Invalid credentials.' }, 401);
      }

      const token = await signSessionToken(
        {
          sub: dbUser.id,
          email: dbUser.email,
          name: dbUser.name,
          role: dbUser.role,
          source: 'd1_user',
        },
        secret
      );
      return jsonResponse({
        token,
        user: { id: dbUser.id, email: dbUser.email, name: dbUser.name, role: dbUser.role },
      });
    }

    // ── Protected /api/admin/* Routes ──────────────────────────────────────────
    if (segments[0] === 'admin') {
      const session = await authenticateRequest(request, env);
      if (!session) {
        return jsonResponse({ error: 'Unauthorized' }, 401);
      }

      const resource = segments[1] || '';
      const itemId = segments[2] || '';

      // Admin Bootstrap (all records including drafts, inquiries, users, audit logs)
      if (method === 'GET' && resource === 'bootstrap') {
        const [publicData, extras] = await Promise.all([readPublicDataset(db), readAdminExtras(db)]);
        return jsonResponse({
          ...publicData,
          inquiries: roleAllows(session.role, ['super_admin', 'content_admin']) ? extras.inquiries : [],
          adminUsers: roleAllows(session.role, ['super_admin']) ? extras.adminUsers : [],
          auditLogs: roleAllows(session.role, ['super_admin']) ? extras.auditLogs : [],
        });
      }

      // Database Audit & Idempotent Seed Reconciliation (super_admin only — never touches admin_users)
      if (method === 'GET' && resource === 'audit-counts') {
        if (!roleAllows(session.role, ['super_admin'])) {
          return jsonResponse({ error: 'Forbidden' }, 403);
        }
        const counts = await getD1TableCounts(db);
        return jsonResponse({
          counts,
          expectedSeedCounts: EXPECTED_SEED_COUNTS,
          adminAuthNote:
            'Primary Super Admin authenticates via Cloudflare Pages encrypted Secrets; admin_users stores optional additional D1 accounts.',
        });
      }

      if (method === 'POST' && resource === 'reconcile-seed') {
        if (!roleAllows(session.role, ['super_admin'])) {
          return jsonResponse({ error: 'Forbidden' }, 403);
        }
        const result = await reconcileD1SeedData(db, session.email, session.role);
        return jsonResponse({ ok: true, ...result });
      }

      // Settings (partial update protecting Marquee / Popup / Settings independently)
      if (method === 'PUT' && resource === 'settings') {
        const body = await parseJsonBody<Record<string, unknown>>(request);
        if (!body) return jsonResponse({ error: 'Invalid JSON' }, 400);

        const isOnlyMarquee = Object.keys(body).length === 1 && 'announcementTicker' in body;
        const isOnlyPopup = Object.keys(body).length === 1 && 'welcomePopup' in body;
        const allowedRoles: AdminRole[] =
          isOnlyMarquee || isOnlyPopup ? ['super_admin', 'content_admin'] : ['super_admin'];

        if (!roleAllows(session.role, allowedRoles)) {
          return jsonResponse({ error: 'Forbidden' }, 403);
        }

        const sanitizedPartial: Record<string, unknown> = { ...body };
        if (typeof sanitizedPartial.palette === 'string' && !isValidPaletteId(sanitizedPartial.palette)) {
          delete sanitizedPartial.palette;
        }
        if (typeof sanitizedPartial.googleMapsUrl === 'string') {
          sanitizedPartial.googleMapsUrl = sanitizeSafeUrl(sanitizedPartial.googleMapsUrl);
        }
        if (sanitizedPartial.announcementTicker && typeof sanitizedPartial.announcementTicker === 'object') {
          const t = sanitizedPartial.announcementTicker as Record<string, unknown>;
          t.bgColor = sanitizeHex(t.bgColor, '#18345e');
          t.textColor = sanitizeHex(t.textColor, '#faf8f4');
          t.linkUrl = sanitizeSafeUrl(t.linkUrl);
          t.fontSizePx = Math.min(24, Math.max(12, Number(t.fontSizePx) || 14));
        }
        if (sanitizedPartial.welcomePopup && typeof sanitizedPartial.welcomePopup === 'object') {
          const p = sanitizedPartial.welcomePopup as Record<string, unknown>;
          p.imageUrl = sanitizeSafeUrl(p.imageUrl);
          p.documentUrl = sanitizeSafeUrl(p.documentUrl);
          p.ctaUrl = sanitizeSafeUrl(p.ctaUrl);
        }

        const updated = await saveSettingsPartial(db, sanitizedPartial);
        await writeAuditLog(
          db,
          session.email,
          session.role,
          'UPDATE',
          'school_settings',
          isOnlyMarquee
            ? 'Updated header scrolling marquee bar'
            : isOnlyPopup
              ? 'Updated landing page welcome popup'
              : 'Updated school settings'
        );
        return jsonResponse({ settings: updated });
      }

      // Events CRUD
      if (resource === 'events') {
        if (method === 'PUT' || method === 'POST') {
          const b = await parseJsonBody<Record<string, unknown>>(request);
          if (!b) return jsonResponse({ error: 'Invalid JSON' }, 400);
          const id = sanitizeText(b.id, 80) || `evt_${Date.now().toString(36)}`;
          const title = (b.title as { en?: string; gu?: string }) || {};
          const summary = (b.summary as { en?: string; gu?: string }) || {};
          const description = (b.description as { en?: string; gu?: string }) || {};
          const location = (b.location as { en?: string; gu?: string }) || {};

          await db
            .prepare(
              `INSERT INTO events
               (id, title_en, title_gu, summary_en, summary_gu, description_en, description_gu, category, start_date, end_date, time_range, location_en, location_gu, school_status, published, linked_album_id, linked_video_id, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(id) DO UPDATE SET
                 title_en=excluded.title_en, title_gu=excluded.title_gu, summary_en=excluded.summary_en, summary_gu=excluded.summary_gu,
                 description_en=excluded.description_en, description_gu=excluded.description_gu, category=excluded.category,
                 start_date=excluded.start_date, end_date=excluded.end_date, time_range=excluded.time_range,
                 location_en=excluded.location_en, location_gu=excluded.location_gu, school_status=excluded.school_status,
                 published=excluded.published, linked_album_id=excluded.linked_album_id, linked_video_id=excluded.linked_video_id`
            )
            .bind(
              id,
              sanitizeText(title.en, 240),
              sanitizeText(title.gu, 240),
              sanitizeText(summary.en, 600),
              sanitizeText(summary.gu, 600),
              sanitizeText(description.en, 4000),
              sanitizeText(description.gu, 4000),
              sanitizeText(b.category, 40) || 'academic',
              sanitizeText(b.startDate, 20),
              sanitizeText(b.endDate || b.startDate, 20),
              b.timeRange ? sanitizeText(b.timeRange, 80) : null,
              sanitizeText(location.en, 240),
              sanitizeText(location.gu, 240),
              ['open', 'closed', 'half_day'].includes(String(b.schoolStatus)) ? String(b.schoolStatus) : 'open',
              b.published ? 1 : 0,
              b.linkedAlbumId ? sanitizeText(b.linkedAlbumId, 80) : null,
              b.linkedVideoId ? sanitizeText(b.linkedVideoId, 80) : null,
              sanitizeText(b.createdAt, 40) || new Date().toISOString()
            )
            .run();

          await writeAuditLog(db, session.email, session.role, 'UPSERT', 'events', `Saved event "${sanitizeText(title.en, 100)}"`);
          return jsonResponse({ ok: true, id });
        }
        if (method === 'DELETE' && itemId) {
          await db.prepare('DELETE FROM events WHERE id = ?').bind(itemId).run();
          await writeAuditLog(db, session.email, session.role, 'DELETE', 'events', `Deleted event ${itemId}`);
          return jsonResponse({ ok: true });
        }
      }

      // Notices CRUD
      if (resource === 'notices') {
        if (method === 'PUT' || method === 'POST') {
          const b = await parseJsonBody<Record<string, unknown>>(request);
          if (!b) return jsonResponse({ error: 'Invalid JSON' }, 400);
          const id = sanitizeText(b.id, 80) || `not_${Date.now().toString(36)}`;
          const title = (b.title as { en?: string; gu?: string }) || {};
          const bodyText = (b.body as { en?: string; gu?: string }) || {};
          const attLabel = (b.attachmentLabel as { en?: string; gu?: string }) || {};

          await db
            .prepare(
              `INSERT INTO notices
               (id, title_en, title_gu, body_en, body_gu, category, published_date, expiry_date, pinned, published, attachment_url, attachment_label_en, attachment_label_gu, reference_number)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(id) DO UPDATE SET
                 title_en=excluded.title_en, title_gu=excluded.title_gu, body_en=excluded.body_en, body_gu=excluded.body_gu,
                 category=excluded.category, published_date=excluded.published_date, expiry_date=excluded.expiry_date,
                 pinned=excluded.pinned, published=excluded.published, attachment_url=excluded.attachment_url,
                 attachment_label_en=excluded.attachment_label_en, attachment_label_gu=excluded.attachment_label_gu,
                 reference_number=excluded.reference_number`
            )
            .bind(
              id,
              sanitizeText(title.en, 240),
              sanitizeText(title.gu, 240),
              sanitizeText(bodyText.en, 4000),
              sanitizeText(bodyText.gu, 4000),
              sanitizeText(b.category, 40) || 'general',
              sanitizeText(b.publishedDate, 20) || new Date().toISOString().slice(0, 10),
              b.expiryDate ? sanitizeText(b.expiryDate, 20) : null,
              b.pinned ? 1 : 0,
              b.published ? 1 : 0,
              b.attachmentUrl ? sanitizeSafeUrl(b.attachmentUrl) || null : null,
              attLabel.en ? sanitizeText(attLabel.en, 200) : null,
              attLabel.gu ? sanitizeText(attLabel.gu, 200) : null,
              b.referenceNumber ? sanitizeText(b.referenceNumber, 80) : null
            )
            .run();

          await writeAuditLog(db, session.email, session.role, 'UPSERT', 'notices', `Saved notice "${sanitizeText(title.en, 100)}"`);
          return jsonResponse({ ok: true, id });
        }
        if (method === 'DELETE' && itemId) {
          await db.prepare('DELETE FROM notices WHERE id = ?').bind(itemId).run();
          await writeAuditLog(db, session.email, session.role, 'DELETE', 'notices', `Deleted notice ${itemId}`);
          return jsonResponse({ ok: true });
        }
      }

      // Albums CRUD (atomic referential cleanup on delete)
      if (resource === 'albums') {
        if (method === 'PUT' || method === 'POST') {
          const b = await parseJsonBody<Record<string, unknown>>(request);
          if (!b) return jsonResponse({ error: 'Invalid JSON' }, 400);
          const id = sanitizeText(b.id, 80) || `alb_${Date.now().toString(36)}`;
          const title = (b.title as { en?: string; gu?: string }) || {};
          const desc = (b.description as { en?: string; gu?: string }) || {};

          await db
            .prepare(
              `INSERT INTO albums
               (id, title_en, title_gu, description_en, description_gu, year, category, cover_image_url, cover_visual_theme, event_date, published)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(id) DO UPDATE SET
                 title_en=excluded.title_en, title_gu=excluded.title_gu, description_en=excluded.description_en,
                 description_gu=excluded.description_gu, year=excluded.year, category=excluded.category,
                 cover_image_url=excluded.cover_image_url, cover_visual_theme=excluded.cover_visual_theme,
                 event_date=excluded.event_date, published=excluded.published`
            )
            .bind(
              id,
              sanitizeText(title.en, 240),
              sanitizeText(title.gu, 240),
              sanitizeText(desc.en, 2000),
              sanitizeText(desc.gu, 2000),
              Number(b.year) || new Date().getFullYear(),
              sanitizeText(b.category, 60) || 'Campus',
              sanitizeSafeUrl(b.coverImageUrl),
              b.coverVisualTheme ? sanitizeText(b.coverVisualTheme, 40) : null,
              sanitizeText(b.eventDate, 20) || new Date().toISOString().slice(0, 10),
              b.published ? 1 : 0
            )
            .run();

          await writeAuditLog(db, session.email, session.role, 'UPSERT', 'albums', `Saved album "${sanitizeText(title.en, 100)}"`);
          return jsonResponse({ ok: true, id });
        }
        if (method === 'DELETE' && itemId) {
          await db.batch([
            db.prepare('UPDATE events SET linked_album_id = NULL WHERE linked_album_id = ?').bind(itemId),
            db.prepare('DELETE FROM media_assets WHERE album_id = ?').bind(itemId),
            db.prepare('DELETE FROM albums WHERE id = ?').bind(itemId),
          ]);
          await writeAuditLog(db, session.email, session.role, 'DELETE', 'albums', `Deleted album ${itemId} and associated media`);
          return jsonResponse({ ok: true });
        }
      }

      // Media Assets CRUD
      if (resource === 'media') {
        if (method === 'PUT' || method === 'POST') {
          const b = await parseJsonBody<Record<string, unknown>>(request);
          if (!b) return jsonResponse({ error: 'Invalid JSON' }, 400);
          const id = sanitizeText(b.id, 80) || `med_${Date.now().toString(36)}`;
          const caption = (b.caption as { en?: string; gu?: string }) || {};
          const canApprove = roleAllows(session.role, ['super_admin', 'content_admin']);
          const approvedFlag = canApprove ? (b.approved ? 1 : 0) : 0;

          await db
            .prepare(
              `INSERT INTO media_assets
               (id, album_id, url, caption_en, caption_gu, photographer, date_taken, approved, downloadable, is_visual_card, visual_theme)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(id) DO UPDATE SET
                 album_id=excluded.album_id, url=excluded.url, caption_en=excluded.caption_en, caption_gu=excluded.caption_gu,
                 photographer=excluded.photographer, date_taken=excluded.date_taken, approved=excluded.approved,
                 downloadable=excluded.downloadable, is_visual_card=excluded.is_visual_card, visual_theme=excluded.visual_theme`
            )
            .bind(
              id,
              sanitizeText(b.albumId, 80),
              sanitizeSafeUrl(b.url),
              sanitizeText(caption.en, 500),
              sanitizeText(caption.gu, 500),
              b.photographer ? sanitizeText(b.photographer, 100) : null,
              b.dateTaken ? sanitizeText(b.dateTaken, 20) : null,
              approvedFlag,
              b.downloadable ? 1 : 0,
              b.isVisualCard ? 1 : 0,
              b.visualTheme ? sanitizeText(b.visualTheme, 40) : null
            )
            .run();

          await writeAuditLog(db, session.email, session.role, 'UPSERT', 'media_assets', `Saved media asset ${id}`);
          return jsonResponse({ ok: true, id });
        }
        if (method === 'DELETE' && itemId) {
          await db.prepare('DELETE FROM media_assets WHERE id = ?').bind(itemId).run();
          await writeAuditLog(db, session.email, session.role, 'DELETE', 'media_assets', `Deleted media asset ${itemId}`);
          return jsonResponse({ ok: true });
        }
      }

      // YouTube Videos CRUD (atomic referential cleanup on delete)
      if (resource === 'videos') {
        if (method === 'PUT' || method === 'POST') {
          const b = await parseJsonBody<Record<string, unknown>>(request);
          if (!b) return jsonResponse({ error: 'Invalid JSON' }, 400);
          const id = sanitizeText(b.id, 80) || `vid_${Date.now().toString(36)}`;
          const title = (b.title as { en?: string; gu?: string }) || {};
          const desc = (b.description as { en?: string; gu?: string }) || {};

          await db
            .prepare(
              `INSERT INTO videos
               (id, title_en, title_gu, description_en, description_gu, youtube_url, youtube_id, video_type, category, channel_name, year, published_date, published)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(id) DO UPDATE SET
                 title_en=excluded.title_en, title_gu=excluded.title_gu, description_en=excluded.description_en,
                 description_gu=excluded.description_gu, youtube_url=excluded.youtube_url, youtube_id=excluded.youtube_id,
                 video_type=excluded.video_type, category=excluded.category, channel_name=excluded.channel_name,
                 year=excluded.year, published_date=excluded.published_date, published=excluded.published`
            )
            .bind(
              id,
              sanitizeText(title.en, 240),
              sanitizeText(title.gu, 240),
              sanitizeText(desc.en, 2000),
              sanitizeText(desc.gu, 2000),
              sanitizeSafeUrl(b.youtubeUrl),
              sanitizeText(b.youtubeId, 120),
              ['video', 'short', 'playlist', 'channel'].includes(String(b.videoType)) ? String(b.videoType) : 'video',
              sanitizeText(b.category, 60) || 'General',
              sanitizeText(b.channelName, 120) || 'PMSHRI MODEL SCHOOL HALOL',
              Number(b.year) || new Date().getFullYear(),
              sanitizeText(b.publishedDate, 20) || new Date().toISOString().slice(0, 10),
              b.published ? 1 : 0
            )
            .run();

          await writeAuditLog(db, session.email, session.role, 'UPSERT', 'videos', `Saved video "${sanitizeText(title.en, 100)}"`);
          return jsonResponse({ ok: true, id });
        }
        if (method === 'DELETE' && itemId) {
          await db.batch([
            db.prepare('UPDATE events SET linked_video_id = NULL WHERE linked_video_id = ?').bind(itemId),
            db.prepare('DELETE FROM videos WHERE id = ?').bind(itemId),
          ]);
          await writeAuditLog(db, session.email, session.role, 'DELETE', 'videos', `Deleted video ${itemId}`);
          return jsonResponse({ ok: true });
        }
      }

      // Board Results CRUD
      if (resource === 'results') {
        if (!roleAllows(session.role, ['super_admin', 'content_admin'])) {
          return jsonResponse({ error: 'Forbidden' }, 403);
        }
        if (method === 'PUT' || method === 'POST') {
          const b = await parseJsonBody<Record<string, unknown>>(request);
          if (!b) return jsonResponse({ error: 'Invalid JSON' }, 400);
          const id = sanitizeText(b.id, 80) || `res_${Date.now().toString(36)}`;
          const notes = (b.notes as { en?: string; gu?: string }) || {};

          await db
            .prepare(
              `INSERT INTO board_results
               (id, academic_year, grade, stream, appeared_count, passed_count, pass_percentage, distinction_count, first_class_count, verified, notes_en, notes_gu)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(id) DO UPDATE SET
                 academic_year=excluded.academic_year, grade=excluded.grade, stream=excluded.stream,
                 appeared_count=excluded.appeared_count, passed_count=excluded.passed_count,
                 pass_percentage=excluded.pass_percentage, distinction_count=excluded.distinction_count,
                 first_class_count=excluded.first_class_count, verified=excluded.verified,
                 notes_en=excluded.notes_en, notes_gu=excluded.notes_gu`
            )
            .bind(
              id,
              sanitizeText(b.academicYear, 20),
              b.grade === 'Class 12' ? 'Class 12' : 'Class 10',
              ['General', 'Science', 'Commerce', 'Arts'].includes(String(b.stream)) ? String(b.stream) : 'General',
              b.appearedCount === null || b.appearedCount === undefined ? null : Number(b.appearedCount),
              b.passedCount === null || b.passedCount === undefined ? null : Number(b.passedCount),
              b.passPercentage === null || b.passPercentage === undefined ? null : Number(b.passPercentage),
              b.distinctionCount === null || b.distinctionCount === undefined ? null : Number(b.distinctionCount),
              b.firstClassCount === null || b.firstClassCount === undefined ? null : Number(b.firstClassCount),
              b.verified ? 1 : 0,
              sanitizeText(notes.en, 1000),
              sanitizeText(notes.gu, 1000)
            )
            .run();

          await writeAuditLog(db, session.email, session.role, 'UPSERT', 'board_results', `Saved board result ${id}`);
          return jsonResponse({ ok: true, id });
        }
        if (method === 'DELETE' && itemId) {
          await db.prepare('DELETE FROM board_results WHERE id = ?').bind(itemId).run();
          await writeAuditLog(db, session.email, session.role, 'DELETE', 'board_results', `Deleted board result ${itemId}`);
          return jsonResponse({ ok: true });
        }
      }

      // Forms CRUD
      if (resource === 'forms') {
        if (method === 'PUT' || method === 'POST') {
          const b = await parseJsonBody<Record<string, unknown>>(request);
          if (!b) return jsonResponse({ error: 'Invalid JSON' }, 400);
          const id = sanitizeText(b.id, 80) || `frm_${Date.now().toString(36)}`;
          const title = (b.title as { en?: string; gu?: string }) || {};
          const desc = (b.description as { en?: string; gu?: string }) || {};

          await db
            .prepare(
              `INSERT INTO school_forms
               (id, title_en, title_gu, description_en, description_gu, category, file_type, file_url, updated_date, published, academic_year)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(id) DO UPDATE SET
                 title_en=excluded.title_en, title_gu=excluded.title_gu, description_en=excluded.description_en,
                 description_gu=excluded.description_gu, category=excluded.category, file_type=excluded.file_type,
                 file_url=excluded.file_url, updated_date=excluded.updated_date, published=excluded.published,
                 academic_year=excluded.academic_year`
            )
            .bind(
              id,
              sanitizeText(title.en, 240),
              sanitizeText(title.gu, 240),
              sanitizeText(desc.en, 1500),
              sanitizeText(desc.gu, 1500),
              sanitizeText(b.category, 40) || 'General',
              ['PDF', 'Word', 'External'].includes(String(b.fileType)) ? String(b.fileType) : 'PDF',
              sanitizeSafeUrl(b.fileUrl),
              sanitizeText(b.updatedDate, 20) || new Date().toISOString().slice(0, 10),
              b.published ? 1 : 0,
              sanitizeText(b.academicYear, 20) || '2026-27'
            )
            .run();

          await writeAuditLog(db, session.email, session.role, 'UPSERT', 'school_forms', `Saved form "${sanitizeText(title.en, 100)}"`);
          return jsonResponse({ ok: true, id });
        }
        if (method === 'DELETE' && itemId) {
          await db.prepare('DELETE FROM school_forms WHERE id = ?').bind(itemId).run();
          await writeAuditLog(db, session.email, session.role, 'DELETE', 'school_forms', `Deleted form ${itemId}`);
          return jsonResponse({ ok: true });
        }
      }

      // Staff CRUD
      if (resource === 'staff') {
        if (!roleAllows(session.role, ['super_admin', 'content_admin'])) {
          return jsonResponse({ error: 'Forbidden' }, 403);
        }
        if (method === 'PUT' || method === 'POST') {
          const b = await parseJsonBody<Record<string, unknown>>(request);
          if (!b) return jsonResponse({ error: 'Invalid JSON' }, 400);
          const id = sanitizeText(b.id, 80) || `stf_${Date.now().toString(36)}`;
          const name = (b.name as { en?: string; gu?: string }) || {};
          const desig = (b.designation as { en?: string; gu?: string }) || {};
          const dept = (b.department as { en?: string; gu?: string }) || {};
          const qual = (b.qualifications as { en?: string; gu?: string }) || {};
          const bio = (b.bio as { en?: string; gu?: string }) || {};

          await db
            .prepare(
              `INSERT INTO staff_profiles
               (id, name_en, name_gu, designation_en, designation_gu, department_en, department_gu, qualifications_en, qualifications_gu, qualifications_verified, bio_en, bio_gu, email, show_email_publicly, joining_year, approved, avatar_initials)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(id) DO UPDATE SET
                 name_en=excluded.name_en, name_gu=excluded.name_gu, designation_en=excluded.designation_en,
                 designation_gu=excluded.designation_gu, department_en=excluded.department_en, department_gu=excluded.department_gu,
                 qualifications_en=excluded.qualifications_en, qualifications_gu=excluded.qualifications_gu,
                 qualifications_verified=excluded.qualifications_verified, bio_en=excluded.bio_en, bio_gu=excluded.bio_gu,
                 email=excluded.email, show_email_publicly=excluded.show_email_publicly, joining_year=excluded.joining_year,
                 approved=excluded.approved, avatar_initials=excluded.avatar_initials`
            )
            .bind(
              id,
              sanitizeText(name.en, 160),
              sanitizeText(name.gu, 160),
              sanitizeText(desig.en, 160),
              sanitizeText(desig.gu, 160),
              sanitizeText(dept.en, 120),
              sanitizeText(dept.gu, 120),
              sanitizeText(qual.en, 300),
              sanitizeText(qual.gu, 300),
              b.qualificationsVerified ? 1 : 0,
              sanitizeText(bio.en, 2000),
              sanitizeText(bio.gu, 2000),
              b.email ? sanitizeText(b.email, 160) : null,
              b.showEmailPublicly ? 1 : 0,
              b.joiningYear ? sanitizeText(b.joiningYear, 12) : null,
              b.approved ? 1 : 0,
              sanitizeText(b.avatarInitials, 4) || 'ST'
            )
            .run();

          await writeAuditLog(db, session.email, session.role, 'UPSERT', 'staff_profiles', `Saved staff "${sanitizeText(name.en, 100)}"`);
          return jsonResponse({ ok: true, id });
        }
        if (method === 'DELETE' && itemId) {
          await db.prepare('DELETE FROM staff_profiles WHERE id = ?').bind(itemId).run();
          await writeAuditLog(db, session.email, session.role, 'DELETE', 'staff_profiles', `Deleted staff ${itemId}`);
          return jsonResponse({ ok: true });
        }
      }

      // Inquiries Manage
      if (resource === 'inquiries') {
        if (!roleAllows(session.role, ['super_admin', 'content_admin'])) {
          return jsonResponse({ error: 'Forbidden' }, 403);
        }
        if (method === 'PATCH' && itemId) {
          const b = await parseJsonBody<{ status?: string }>(request);
          const nextStatus = b?.status === 'reviewed' ? 'reviewed' : 'new';
          await db
            .prepare('UPDATE contact_submissions SET status = ? WHERE id = ?')
            .bind(nextStatus, itemId)
            .run();
          await writeAuditLog(db, session.email, session.role, 'UPDATE', 'contact_submissions', `Marked inquiry ${itemId} as ${nextStatus}`);
          return jsonResponse({ ok: true });
        }
        if (method === 'DELETE' && itemId) {
          await db.prepare('DELETE FROM contact_submissions WHERE id = ?').bind(itemId).run();
          await writeAuditLog(db, session.email, session.role, 'DELETE', 'contact_submissions', `Deleted inquiry ${itemId}`);
          return jsonResponse({ ok: true });
        }
      }

      // Admin Users Management (super_admin only)
      if (resource === 'users') {
        if (!roleAllows(session.role, ['super_admin'])) {
          return jsonResponse({ error: 'Forbidden' }, 403);
        }
        if (method === 'POST') {
          const b = await parseJsonBody<{ name?: string; email?: string; role?: AdminRole; password?: string }>(request);
          const name = sanitizeText(b?.name, 120);
          const email = sanitizeText(b?.email, 160).toLowerCase();
          const role: AdminRole =
            b?.role === 'super_admin' || b?.role === 'content_admin' || b?.role === 'editor' ? b.role : 'editor';
          const password = typeof b?.password === 'string' ? b.password : '';
          if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 10) {
            return jsonResponse({ error: 'Name, valid email, and password (10+ characters) are required.' }, 400);
          }

          const existingUser = await db
            .prepare('SELECT id FROM admin_users WHERE lower(email) = ?')
            .bind(email)
            .first<{ id: string }>();
          if (existingUser) {
            return jsonResponse({ error: 'An administrator with that email already exists.' }, 409);
          }

          const id = `adm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
          const passwordHash = await hashPassword(password);
          await db
            .prepare(
              `INSERT INTO admin_users (id, name, email, role, password_hash, is_active, created_at)
               VALUES (?, ?, ?, ?, ?, 1, ?)`
            )
            .bind(id, name, email, role, passwordHash, new Date().toISOString())
            .run();

          await writeAuditLog(db, session.email, session.role, 'CREATE', 'admin_users', `Created admin user ${email} (${role})`);
          return jsonResponse({ ok: true, id }, 201);
        }
        if (method === 'DELETE' && itemId) {
          if (itemId === session.sub) {
            return jsonResponse({ error: 'Cannot remove your own active administrator account.' }, 400);
          }
          await db.prepare('DELETE FROM admin_users WHERE id = ?').bind(itemId).run();
          await writeAuditLog(db, session.email, session.role, 'DELETE', 'admin_users', `Removed admin user ${itemId}`);
          return jsonResponse({ ok: true });
        }
      }
    }

    return jsonResponse({ error: 'Not Found' }, 404);
  } catch (err) {
    console.error('[Cloudflare API Error]', err);
    return jsonResponse({ error: 'Internal Server Error' }, 500);
  }
};
