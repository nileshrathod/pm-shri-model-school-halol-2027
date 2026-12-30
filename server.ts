import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { INITIAL_SCHOOL_DATA } from './src/data/initialSchoolData';
import { isValidPaletteId } from './src/lib/palettes';
import {
  hashPassword,
  roleAllows,
  signSessionToken,
  timingSafeEqual,
  verifyPassword,
  verifySessionToken,
  type SessionPayload,
} from './cloudflare/auth';
import { sanitizeHex, sanitizeSafeUrl, sanitizeText } from './cloudflare/media';
import type {
  AdminRole,
  AdminUser,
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
} from './src/types/school';

interface StoredAdminUser extends AdminUser {
  passwordHash: string;
}

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Ephemeral in-memory signing secret fallback for local preview only when SESSION_SECRET env is unset
const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const envSecret = (process.env.SESSION_SECRET || '').trim();
  return envSecret.length >= 16 ? envSecret : EPHEMERAL_DEV_SECRET;
}

function getEnvSuperAdmin(): { email: string; password: string } | null {
  const email = (process.env.ADMIN_SUPER_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_SUPER_PASSWORD || '';
  if (email.length > 3 && password.length >= 10) {
    return { email, password };
  }
  return null;
}

// Local dev parity store (mirrors Cloudflare D1 12-table dataset)
const state: Omit<SchoolDataset, 'adminUsers'> & { adminUsers: StoredAdminUser[] } = {
  settings: structuredClone(INITIAL_SCHOOL_DATA.settings),
  events: structuredClone(INITIAL_SCHOOL_DATA.events),
  notices: structuredClone(INITIAL_SCHOOL_DATA.notices),
  albums: structuredClone(INITIAL_SCHOOL_DATA.albums),
  mediaAssets: structuredClone(INITIAL_SCHOOL_DATA.mediaAssets),
  videos: structuredClone(INITIAL_SCHOOL_DATA.videos),
  boardResults: structuredClone(INITIAL_SCHOOL_DATA.boardResults),
  forms: structuredClone(INITIAL_SCHOOL_DATA.forms),
  staff: structuredClone(INITIAL_SCHOOL_DATA.staff),
  inquiries: structuredClone(INITIAL_SCHOOL_DATA.inquiries),
  adminUsers: [],
  auditLogs: structuredClone(INITIAL_SCHOOL_DATA.auditLogs),
};

function addAudit(actorEmail: string, actorRole: AdminRole, action: string, entityType: string, summary: string) {
  state.auditLogs.unshift({
    id: `aud_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    actorEmail,
    actorRole,
    action,
    entityType,
    summary,
  });
  if (state.auditLogs.length > 200) {
    state.auditLogs.length = 200;
  }
}

function checkSameOrigin(req: express.Request): boolean {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD') return true;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host || '';
  const origin = req.headers.origin;
  const referer = req.headers.referer;

  const allowed = new Set<string>();
  if (host) {
    allowed.add(`https://${host}`);
    allowed.add(`http://${host}`);
  }
  if (origin) return allowed.has(origin);
  if (referer) {
    try {
      return allowed.has(new URL(referer).origin);
    } catch {
      return false;
    }
  }
  return true;
}

async function authenticateExpress(req: express.Request): Promise<SessionPayload | null> {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const payload = await verifySessionToken(token, getSessionSecret());
  if (!payload) return null;

  if (payload.source === 'd1_user') {
    const found = state.adminUsers.find((u) => u.id === payload.sub && u.isActive);
    if (!found) return null;
    return { ...payload, name: found.name, email: found.email, role: found.role };
  }
  return payload;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  const api = express.Router();

  // No-store + Same-Origin guard for all API routes
  api.use((req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (req.method === 'OPTIONS') {
      res.status(405).json({ error: 'Method Not Allowed' });
      return;
    }
    if (!checkSameOrigin(req)) {
      res.status(403).json({ error: 'Cross-origin write rejected' });
      return;
    }
    next();
  });

  api.get('/health', (_req, res) => {
    res.json({
      ok: true,
      runtime: 'local-express-dev-parity',
      authConfigured: Boolean(getEnvSuperAdmin() || state.adminUsers.length > 0),
      r2Configured: false,
    });
  });

  api.get('/bootstrap', (_req, res) => {
    res.json({
      settings: state.settings,
      events: state.events.filter((e) => e.published),
      notices: state.notices.filter((n) => n.published),
      albums: state.albums.filter((a) => a.published),
      mediaAssets: state.mediaAssets.filter((m) => m.approved),
      videos: state.videos.filter((v) => v.published),
      boardResults: state.boardResults,
      forms: state.forms.filter((f) => f.published),
      staff: state.staff
        .filter((s) => s.approved)
        .map((s) => ({ ...s, email: s.showEmailPublicly ? s.email : undefined })),
      r2Configured: false,
      authConfigured: Boolean(getEnvSuperAdmin() || state.adminUsers.length > 0),
    });
  });

  api.post('/contact', (req, res) => {
    const senderName = sanitizeText(req.body?.senderName, 120);
    const email = sanitizeText(req.body?.email, 160);
    const phone = sanitizeText(req.body?.phone, 40);
    const subject = sanitizeText(req.body?.subject, 200);
    const message = sanitizeText(req.body?.message, 4000);

    if (!senderName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !subject || !message) {
      res.status(400).json({ error: 'Please provide a valid name, email, subject, and message.' });
      return;
    }

    const inquiry: ContactInquiry = {
      id: `inq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      senderName,
      email,
      phone,
      subject,
      message,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    state.inquiries.unshift(inquiry);
    res.status(201).json(inquiry);
  });

  api.get('/auth/status', (_req, res) => {
    const hasEnv = Boolean(getEnvSuperAdmin());
    const hasClaimed = state.adminUsers.some((u) => u.role === 'super_admin' && u.isActive);
    res.json({
      authConfigured: hasEnv || hasClaimed,
      setupAvailable: !hasEnv && !hasClaimed,
      r2Configured: false,
    });
  });

  // One-time first-run admin setup in local preview when env secrets are not yet configured
  api.post('/auth/setup', async (req, res) => {
    const hasEnv = Boolean(getEnvSuperAdmin());
    const hasClaimed = state.adminUsers.some((u) => u.role === 'super_admin' && u.isActive);
    if (hasEnv || hasClaimed) {
      res.status(403).json({ error: 'Administrator account is already configured.' });
      return;
    }
    const name = sanitizeText(req.body?.name, 120) || 'School Super Administrator';
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 10) {
      res.status(400).json({ error: 'Enter a valid email and a password of at least 10 characters.' });
      return;
    }

    const passwordHash = await hashPassword(password);
    const created: StoredAdminUser = {
      id: `adm_${Date.now().toString(36)}`,
      name,
      email,
      role: 'super_admin',
      isActive: true,
      createdAt: new Date().toISOString(),
      passwordHash,
    };
    state.adminUsers.unshift(created);
    addAudit(email, 'super_admin', 'SETUP', 'admin_users', `Initialized first-run super administrator (${email})`);

    const token = await signSessionToken(
      { sub: created.id, email: created.email, name: created.name, role: created.role, source: 'd1_user' },
      getSessionSecret()
    );
    res.status(201).json({
      token,
      user: { id: created.id, email: created.email, name: created.name, role: created.role },
    });
  });

  api.get('/auth/me', async (req, res) => {
    const session = await authenticateExpress(req);
    if (!session) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({
      authenticated: true,
      user: { id: session.sub, email: session.email, name: session.name, role: session.role },
    });
  });

  api.post('/auth/login', async (req, res) => {
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const envSuper = getEnvSuperAdmin();
    const enc = new TextEncoder();
    if (
      envSuper &&
      email === envSuper.email &&
      timingSafeEqual(enc.encode(password), enc.encode(envSuper.password))
    ) {
      const token = await signSessionToken(
        {
          sub: 'env_super',
          email: envSuper.email,
          name: 'School Super Administrator',
          role: 'super_admin',
          source: 'env_super',
        },
        getSessionSecret()
      );
      res.json({
        token,
        user: { id: 'env_super', email: envSuper.email, name: 'School Super Administrator', role: 'super_admin' },
      });
      return;
    }

    const user = state.adminUsers.find((u) => u.email.toLowerCase() === email && u.isActive);
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }

    const token = await signSessionToken(
      { sub: user.id, email: user.email, name: user.name, role: user.role, source: 'd1_user' },
      getSessionSecret()
    );
    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    });
  });

  // Protected Admin Middleware
  const adminRouter = express.Router();
  adminRouter.use(async (req, res, next) => {
    const session = await authenticateExpress(req);
    if (!session) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    (req as express.Request & { session?: SessionPayload }).session = session;
    next();
  });

  const getSession = (req: express.Request) => (req as express.Request & { session: SessionPayload }).session;

  adminRouter.get('/bootstrap', (req, res) => {
    const session = getSession(req);
    res.json({
      settings: state.settings,
      events: state.events,
      notices: state.notices,
      albums: state.albums,
      mediaAssets: state.mediaAssets,
      videos: state.videos,
      boardResults: state.boardResults,
      forms: state.forms,
      staff: state.staff,
      inquiries: roleAllows(session.role, ['super_admin', 'content_admin']) ? state.inquiries : [],
      adminUsers: roleAllows(session.role, ['super_admin'])
        ? state.adminUsers.map(({ passwordHash: _omit, ...u }) => u)
        : [],
      auditLogs: roleAllows(session.role, ['super_admin']) ? state.auditLogs : [],
    });
  });

  adminRouter.put('/settings', (req, res) => {
    const session = getSession(req);
    const body = (req.body || {}) as Partial<SchoolSettings>;
    const isOnlyMarquee = Object.keys(body).length === 1 && 'announcementTicker' in body;
    const isOnlyPopup = Object.keys(body).length === 1 && 'welcomePopup' in body;
    const allowed: AdminRole[] = isOnlyMarquee || isOnlyPopup ? ['super_admin', 'content_admin'] : ['super_admin'];
    if (!roleAllows(session.role, allowed)) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    if (body.palette && !isValidPaletteId(body.palette)) {
      delete body.palette;
    }
    if (body.googleMapsUrl !== undefined) {
      body.googleMapsUrl = sanitizeSafeUrl(body.googleMapsUrl);
    }
    if (body.announcementTicker) {
      body.announcementTicker = {
        ...state.settings.announcementTicker,
        ...body.announcementTicker,
        bgColor: sanitizeHex(body.announcementTicker.bgColor, '#18345e'),
        textColor: sanitizeHex(body.announcementTicker.textColor, '#faf8f4'),
        linkUrl: sanitizeSafeUrl(body.announcementTicker.linkUrl),
        fontSizePx: Math.min(24, Math.max(12, Number(body.announcementTicker.fontSizePx) || 14)),
      };
    }
    if (body.welcomePopup) {
      body.welcomePopup = {
        ...state.settings.welcomePopup,
        ...body.welcomePopup,
        imageUrl: sanitizeSafeUrl(body.welcomePopup.imageUrl),
        documentUrl: sanitizeSafeUrl(body.welcomePopup.documentUrl),
        ctaUrl: sanitizeSafeUrl(body.welcomePopup.ctaUrl),
      };
    }

    state.settings = {
      ...state.settings,
      ...body,
      announcementTicker: body.announcementTicker || state.settings.announcementTicker,
      welcomePopup: body.welcomePopup || state.settings.welcomePopup,
      leadershipMessage: body.leadershipMessage
        ? { ...state.settings.leadershipMessage, ...body.leadershipMessage }
        : state.settings.leadershipMessage,
    };

    addAudit(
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
    res.json({ settings: state.settings });
  });

  adminRouter.put('/events', (req, res) => {
    const session = getSession(req);
    const ev = req.body as SchoolEvent;
    const idx = state.events.findIndex((x) => x.id === ev.id);
    if (idx >= 0) state.events[idx] = ev;
    else state.events.unshift(ev);
    addAudit(session.email, session.role, 'UPSERT', 'events', `Saved event "${ev.title.en}"`);
    res.json({ ok: true, id: ev.id });
  });

  adminRouter.delete('/events/:id', (req, res) => {
    const session = getSession(req);
    state.events = state.events.filter((x) => x.id !== req.params.id);
    addAudit(session.email, session.role, 'DELETE', 'events', `Deleted event ${req.params.id}`);
    res.json({ ok: true });
  });

  adminRouter.put('/notices', (req, res) => {
    const session = getSession(req);
    const n = req.body as SchoolNotice;
    if (n.attachmentUrl) n.attachmentUrl = sanitizeSafeUrl(n.attachmentUrl) || undefined;
    const idx = state.notices.findIndex((x) => x.id === n.id);
    if (idx >= 0) state.notices[idx] = n;
    else state.notices.unshift(n);
    addAudit(session.email, session.role, 'UPSERT', 'notices', `Saved notice "${n.title.en}"`);
    res.json({ ok: true, id: n.id });
  });

  adminRouter.delete('/notices/:id', (req, res) => {
    const session = getSession(req);
    state.notices = state.notices.filter((x) => x.id !== req.params.id);
    addAudit(session.email, session.role, 'DELETE', 'notices', `Deleted notice ${req.params.id}`);
    res.json({ ok: true });
  });

  adminRouter.put('/albums', (req, res) => {
    const session = getSession(req);
    const a = req.body as PhotoAlbum;
    a.coverImageUrl = sanitizeSafeUrl(a.coverImageUrl);
    const idx = state.albums.findIndex((x) => x.id === a.id);
    if (idx >= 0) state.albums[idx] = a;
    else state.albums.unshift(a);
    addAudit(session.email, session.role, 'UPSERT', 'albums', `Saved album "${a.title.en}"`);
    res.json({ ok: true, id: a.id });
  });

  adminRouter.delete('/albums/:id', (req, res) => {
    const session = getSession(req);
    state.albums = state.albums.filter((x) => x.id !== req.params.id);
    state.mediaAssets = state.mediaAssets.filter((m) => m.albumId !== req.params.id);
    state.events = state.events.map((e) => (e.linkedAlbumId === req.params.id ? { ...e, linkedAlbumId: undefined } : e));
    addAudit(session.email, session.role, 'DELETE', 'albums', `Deleted album ${req.params.id}`);
    res.json({ ok: true });
  });

  adminRouter.put('/media', (req, res) => {
    const session = getSession(req);
    const m = req.body as MediaAsset;
    m.url = sanitizeSafeUrl(m.url);
    if (!roleAllows(session.role, ['super_admin', 'content_admin'])) {
      m.approved = false;
    }
    const idx = state.mediaAssets.findIndex((x) => x.id === m.id);
    if (idx >= 0) state.mediaAssets[idx] = m;
    else state.mediaAssets.unshift(m);
    addAudit(session.email, session.role, 'UPSERT', 'media_assets', `Saved media asset ${m.id}`);
    res.json({ ok: true, id: m.id });
  });

  adminRouter.delete('/media/:id', (req, res) => {
    const session = getSession(req);
    state.mediaAssets = state.mediaAssets.filter((x) => x.id !== req.params.id);
    addAudit(session.email, session.role, 'DELETE', 'media_assets', `Deleted media asset ${req.params.id}`);
    res.json({ ok: true });
  });

  adminRouter.put('/videos', (req, res) => {
    const session = getSession(req);
    const v = req.body as SchoolVideo;
    v.youtubeUrl = sanitizeSafeUrl(v.youtubeUrl);
    const idx = state.videos.findIndex((x) => x.id === v.id);
    if (idx >= 0) state.videos[idx] = v;
    else state.videos.unshift(v);
    addAudit(session.email, session.role, 'UPSERT', 'videos', `Saved video "${v.title.en}"`);
    res.json({ ok: true, id: v.id });
  });

  adminRouter.delete('/videos/:id', (req, res) => {
    const session = getSession(req);
    state.videos = state.videos.filter((x) => x.id !== req.params.id);
    state.events = state.events.map((e) => (e.linkedVideoId === req.params.id ? { ...e, linkedVideoId: undefined } : e));
    addAudit(session.email, session.role, 'DELETE', 'videos', `Deleted video ${req.params.id}`);
    res.json({ ok: true });
  });

  adminRouter.put('/results', (req, res) => {
    const session = getSession(req);
    if (!roleAllows(session.role, ['super_admin', 'content_admin'])) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    const r = req.body as BoardResultRecord;
    const idx = state.boardResults.findIndex((x) => x.id === r.id);
    if (idx >= 0) state.boardResults[idx] = r;
    else state.boardResults.unshift(r);
    addAudit(session.email, session.role, 'UPSERT', 'board_results', `Saved board result ${r.id}`);
    res.json({ ok: true, id: r.id });
  });

  adminRouter.delete('/results/:id', (req, res) => {
    const session = getSession(req);
    if (!roleAllows(session.role, ['super_admin', 'content_admin'])) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    state.boardResults = state.boardResults.filter((x) => x.id !== req.params.id);
    addAudit(session.email, session.role, 'DELETE', 'board_results', `Deleted board result ${req.params.id}`);
    res.json({ ok: true });
  });

  adminRouter.put('/forms', (req, res) => {
    const session = getSession(req);
    const f = req.body as SchoolFormItem;
    f.fileUrl = sanitizeSafeUrl(f.fileUrl);
    const idx = state.forms.findIndex((x) => x.id === f.id);
    if (idx >= 0) state.forms[idx] = f;
    else state.forms.unshift(f);
    addAudit(session.email, session.role, 'UPSERT', 'school_forms', `Saved form "${f.title.en}"`);
    res.json({ ok: true, id: f.id });
  });

  adminRouter.delete('/forms/:id', (req, res) => {
    const session = getSession(req);
    state.forms = state.forms.filter((x) => x.id !== req.params.id);
    addAudit(session.email, session.role, 'DELETE', 'school_forms', `Deleted form ${req.params.id}`);
    res.json({ ok: true });
  });

  adminRouter.put('/staff', (req, res) => {
    const session = getSession(req);
    if (!roleAllows(session.role, ['super_admin', 'content_admin'])) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    const s = req.body as StaffProfile;
    const idx = state.staff.findIndex((x) => x.id === s.id);
    if (idx >= 0) state.staff[idx] = s;
    else state.staff.unshift(s);
    addAudit(session.email, session.role, 'UPSERT', 'staff_profiles', `Saved staff "${s.name.en}"`);
    res.json({ ok: true, id: s.id });
  });

  adminRouter.delete('/staff/:id', (req, res) => {
    const session = getSession(req);
    if (!roleAllows(session.role, ['super_admin', 'content_admin'])) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    state.staff = state.staff.filter((x) => x.id !== req.params.id);
    addAudit(session.email, session.role, 'DELETE', 'staff_profiles', `Deleted staff ${req.params.id}`);
    res.json({ ok: true });
  });

  adminRouter.patch('/inquiries/:id', (req, res) => {
    const session = getSession(req);
    if (!roleAllows(session.role, ['super_admin', 'content_admin'])) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    const nextStatus = req.body?.status === 'reviewed' ? 'reviewed' : 'new';
    state.inquiries = state.inquiries.map((i) => (i.id === req.params.id ? { ...i, status: nextStatus } : i));
    addAudit(session.email, session.role, 'UPDATE', 'contact_submissions', `Marked inquiry ${req.params.id} as ${nextStatus}`);
    res.json({ ok: true });
  });

  adminRouter.delete('/inquiries/:id', (req, res) => {
    const session = getSession(req);
    if (!roleAllows(session.role, ['super_admin', 'content_admin'])) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    state.inquiries = state.inquiries.filter((i) => i.id !== req.params.id);
    addAudit(session.email, session.role, 'DELETE', 'contact_submissions', `Deleted inquiry ${req.params.id}`);
    res.json({ ok: true });
  });

  adminRouter.post('/users', async (req, res) => {
    const session = getSession(req);
    if (!roleAllows(session.role, ['super_admin'])) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    const name = sanitizeText(req.body?.name, 120);
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const role: AdminRole =
      req.body?.role === 'super_admin' || req.body?.role === 'content_admin' || req.body?.role === 'editor'
        ? req.body.role
        : 'editor';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!name || !email || password.length < 10) {
      res.status(400).json({ error: 'Name, email, and password (10+ characters) are required.' });
      return;
    }
    if (state.adminUsers.some((u) => u.email.toLowerCase() === email)) {
      res.status(409).json({ error: 'An administrator with that email already exists.' });
      return;
    }

    const created: StoredAdminUser = {
      id: `adm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      email,
      role,
      isActive: true,
      createdAt: new Date().toISOString(),
      passwordHash: await hashPassword(password),
    };
    state.adminUsers.unshift(created);
    addAudit(session.email, session.role, 'CREATE', 'admin_users', `Created admin account ${email} (${role})`);
    res.status(201).json({ ok: true, id: created.id });
  });

  adminRouter.delete('/users/:id', (req, res) => {
    const session = getSession(req);
    if (!roleAllows(session.role, ['super_admin'])) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    if (req.params.id === session.sub) {
      res.status(400).json({ error: 'Cannot remove your own active administrator account.' });
      return;
    }
    state.adminUsers = state.adminUsers.filter((u) => u.id !== req.params.id);
    addAudit(session.email, session.role, 'DELETE', 'admin_users', `Removed admin user ${req.params.id}`);
    res.json({ ok: true });
  });

  adminRouter.get('/audit-counts', (req, res) => {
    const session = getSession(req);
    if (!roleAllows(session.role, ['super_admin'])) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    res.json({
      counts: {
        school_settings: 1,
        events: state.events.length,
        notices: state.notices.length,
        albums: state.albums.length,
        media_assets: state.mediaAssets.length,
        videos: state.videos.length,
        board_results: state.boardResults.length,
        school_forms: state.forms.length,
        staff_profiles: state.staff.length,
        contact_submissions: state.inquiries.length,
        admin_users: state.adminUsers.length,
        audit_logs: state.auditLogs.length,
      },
      expectedSeedCounts: {
        school_settings: 1,
        events: INITIAL_SCHOOL_DATA.events.length,
        notices: INITIAL_SCHOOL_DATA.notices.length,
        albums: INITIAL_SCHOOL_DATA.albums.length,
        media_assets: INITIAL_SCHOOL_DATA.mediaAssets.length,
        videos: INITIAL_SCHOOL_DATA.videos.length,
        board_results: INITIAL_SCHOOL_DATA.boardResults.length,
        school_forms: INITIAL_SCHOOL_DATA.forms.length,
        staff_profiles: INITIAL_SCHOOL_DATA.staff.length,
      },
    });
  });

  adminRouter.post('/reconcile-seed', (req, res) => {
    const session = getSession(req);
    if (!roleAllows(session.role, ['super_admin'])) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    const addMissing = <T extends { id: string }>(target: T[], seed: T[]) => {
      const existingIds = new Set(target.map((x) => x.id));
      let added = 0;
      for (const item of seed) {
        if (!existingIds.has(item.id)) {
          target.push(structuredClone(item));
          added++;
        }
      }
      return added;
    };
    const restoredCounts = {
      school_settings: 0,
      events: addMissing(state.events, INITIAL_SCHOOL_DATA.events),
      notices: addMissing(state.notices, INITIAL_SCHOOL_DATA.notices),
      albums: addMissing(state.albums, INITIAL_SCHOOL_DATA.albums),
      media_assets: addMissing(state.mediaAssets, INITIAL_SCHOOL_DATA.mediaAssets),
      videos: addMissing(state.videos, INITIAL_SCHOOL_DATA.videos),
      board_results: addMissing(state.boardResults, INITIAL_SCHOOL_DATA.boardResults),
      school_forms: addMissing(state.forms, INITIAL_SCHOOL_DATA.forms),
      staff_profiles: addMissing(state.staff, INITIAL_SCHOOL_DATA.staff),
    };
    addAudit(session.email, session.role, 'RECONCILE', 'seed_data', 'Safely reconciled missing seed records (admin_users untouched).');
    res.json({ ok: true, restoredCounts });
  });

  api.use('/admin', adminRouter);
  app.use('/api', api);

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PM SHRI Model School, Halol server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
