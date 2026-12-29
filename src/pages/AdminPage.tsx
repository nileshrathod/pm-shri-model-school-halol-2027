import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Bell,
  CalendarDays,
  FileText,
  Images,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  MessageSquareMore,
  Settings,
  Shield,
  Users,
  Youtube,
} from 'lucide-react';
import { useSchoolData } from '../contexts/SchoolDataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { SchoolCrest } from '../components/SchoolCrest';
import { MarqueeTab } from '../components/admin/MarqueeTab';
import { LandingPopupTab } from '../components/admin/LandingPopupTab';
import { SchoolSettingsTab } from '../components/admin/SchoolSettingsTab';
import { InquiriesDataTable } from '../components/admin/InquiriesDataTable';
import {
  AlbumsMediaAdminTab,
  EventsAdminTab,
  FormsAdminTab,
  NoticesAdminTab,
  ResultsAdminTab,
  RolesAuditAdminTab,
  StaffAdminTab,
  VideosAdminTab,
} from '../components/admin/ContentTabs';
import type { AdminRole } from '../types/school';

type AdminTabId =
  | 'overview'
  | 'events'
  | 'notices'
  | 'albums'
  | 'videos'
  | 'results'
  | 'forms'
  | 'staff'
  | 'marquee'
  | 'popup'
  | 'settings'
  | 'roles'
  | 'inquiries';

interface TabDefinition {
  id: AdminTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  allowedRoles: AdminRole[];
}

const ADMIN_TABS: TabDefinition[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, allowedRoles: ['super_admin', 'content_admin', 'editor'] },
  { id: 'events', label: 'Events', icon: CalendarDays, allowedRoles: ['super_admin', 'content_admin', 'editor'] },
  { id: 'notices', label: 'Notices', icon: Bell, allowedRoles: ['super_admin', 'content_admin', 'editor'] },
  { id: 'albums', label: 'Albums & Media', icon: Images, allowedRoles: ['super_admin', 'content_admin', 'editor'] },
  { id: 'videos', label: 'YouTube Videos', icon: Youtube, allowedRoles: ['super_admin', 'content_admin', 'editor'] },
  { id: 'results', label: 'Board Results', icon: Award, allowedRoles: ['super_admin', 'content_admin'] },
  { id: 'forms', label: 'Forms & PDFs', icon: FileText, allowedRoles: ['super_admin', 'content_admin', 'editor'] },
  { id: 'staff', label: 'Staff', icon: Users, allowedRoles: ['super_admin', 'content_admin'] },
  { id: 'marquee', label: 'Marquee Bar', icon: Megaphone, allowedRoles: ['super_admin', 'content_admin'] },
  { id: 'popup', label: 'Landing Popup', icon: MessageSquareMore, allowedRoles: ['super_admin', 'content_admin'] },
  { id: 'settings', label: 'School Settings', icon: Settings, allowedRoles: ['super_admin'] },
  { id: 'roles', label: 'Roles & Audit', icon: Shield, allowedRoles: ['super_admin'] },
  { id: 'inquiries', label: 'Inquiries', icon: Inbox, allowedRoles: ['super_admin', 'content_admin'] },
];

export const AdminPage: React.FC = () => {
  const { data, authUser, authStatus, loginAdmin, setupFirstAdmin, logoutAdmin } = useSchoolData();
  const { bi } = useLanguage();
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');

  // Sign-in / first-run setup form state
  const [name, setName] = useState('School Super Administrator');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);
    const res = authStatus.setupAvailable
      ? await setupFirstAdmin(name.trim(), email.trim(), password)
      : await loginAdmin(email.trim(), password);
    setSubmitting(false);
    if (!res.ok) {
      setAuthError(res.error || 'Authentication failed.');
    } else {
      setPassword('');
    }
  };

  if (!authUser) {
    return (
      <div className="sx-container py-14 lg:py-20">
        <div className="max-w-md mx-auto p-7 sm:p-8 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-6">
          <div className="flex items-center gap-3.5 border-b border-sx-line pb-5">
            <SchoolCrest size={42} />
            <div>
              <h1 className="font-serif text-2xl font-semibold text-sx-ink">
                {authStatus.setupAvailable ? 'Initial Administrator Setup' : 'Administrator Portal'}
              </h1>
              <p className="text-xs text-sx-ink-muted mt-0.5">{bi(data.settings.schoolName)}</p>
            </div>
          </div>

          {!authStatus.authConfigured && !authStatus.setupAvailable && (
            <div className="p-4 rounded-md bg-sx-heritage-soft border border-sx-heritage/35 text-xs text-sx-ink leading-relaxed space-y-1.5">
              <div className="font-semibold text-sx-heritage">Production Secrets Required</div>
              <p>
                Configure <code className="font-mono">SESSION_SECRET</code> (16+ characters),{' '}
                <code className="font-mono">ADMIN_SUPER_EMAIL</code>, and{' '}
                <code className="font-mono">ADMIN_SUPER_PASSWORD</code> (10+ characters) as encrypted Secrets in
                Cloudflare Pages Settings to activate sign-in.
              </p>
            </div>
          )}

          {authStatus.setupAvailable && (
            <p className="text-xs text-sx-ink-muted leading-relaxed">
              Create your initial Super Administrator email and password (minimum 10 characters) for this workspace.
              Production deployments use encrypted Cloudflare Pages Secrets.
            </p>
          )}

          {authError && (
            <div className="p-3 rounded-md bg-red-600/10 border border-red-600/30 text-xs text-red-700 dark:text-red-300">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authStatus.setupAvailable && (
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-sx-ink">Administrator Name</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
                />
              </label>
            )}

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-sx-ink">Official Email</span>
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="principal@pmshrihalol.edu.in"
                className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-sx-ink">
                Password {authStatus.setupAvailable ? '(min. 10 characters)' : ''}
              </span>
              <input
                type="password"
                required
                minLength={authStatus.setupAvailable ? 10 : 1}
                autoComplete={authStatus.setupAvailable ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-md bg-sx-accent text-sx-accent-contrast text-sm font-medium hover:bg-sx-accent-hover disabled:opacity-50 transition-colors"
            >
              <Lock className="w-4 h-4" />
              <span>
                {submitting
                  ? 'Verifying...'
                  : authStatus.setupAvailable
                    ? 'Create Super Administrator & Sign In'
                    : 'Sign In to Administrator Portal'}
              </span>
            </button>
          </form>

          <div className="pt-3 border-t border-sx-line text-center">
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-sx-ink-muted hover:text-sx-ink">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Public School Website</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const visibleTabs = ADMIN_TABS.filter((tab) => tab.allowedRoles.includes(authUser.role));
  const effectiveTab = visibleTabs.some((t) => t.id === activeTab) ? activeTab : 'overview';

  const pendingMediaCount = data.mediaAssets.filter((m) => !m.approved).length;
  const pendingStaffCount = data.staff.filter((s) => !s.approved).length;
  const newInquiriesCount = data.inquiries.filter((i) => i.status === 'new').length;

  const summaryStats = [
    { label: 'Events & Holidays', count: data.events.length, tab: 'events' as AdminTabId },
    { label: 'Notices & Circulars', count: data.notices.length, tab: 'notices' as AdminTabId },
    { label: 'Photo Albums', count: data.albums.length, tab: 'albums' as AdminTabId },
    { label: 'Media Assets', count: data.mediaAssets.length, tab: 'albums' as AdminTabId },
    { label: 'YouTube Videos', count: data.videos.length, tab: 'videos' as AdminTabId },
    { label: 'Board Result Rows', count: data.boardResults.length, tab: 'results' as AdminTabId },
    { label: 'Forms & Resources', count: data.forms.length, tab: 'forms' as AdminTabId },
    { label: 'Staff Profiles', count: data.staff.length, tab: 'staff' as AdminTabId },
    { label: 'Contact Inquiries', count: data.inquiries.length, tab: 'inquiries' as AdminTabId },
  ];

  return (
    <div className="sx-container py-8 lg:py-10 space-y-6">
      <header className="p-5 sm:p-6 rounded-lg bg-sx-surface-elevated border border-sx-line flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-sx-ink-subtle">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-sx-ink">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Public Website</span>
            </Link>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">UDISE {data.settings.udiseCode}</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-sx-ink">
            {bi(data.settings.shortName)} — Administration Portal
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="text-right">
            <div className="font-semibold text-sx-ink">{authUser.name}</div>
            <div className="font-mono text-sx-ink-subtle">
              {authUser.email} · {authUser.role}
            </div>
          </div>
          <button
            type="button"
            onClick={logoutAdmin}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-sx-line bg-sx-surface text-sx-ink hover:bg-sx-canvas transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3">
          <nav
            className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible p-2 rounded-lg bg-sx-surface-elevated border border-sx-line"
            aria-label="Administration sections"
          >
            {visibleTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = effectiveTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-sx-accent text-sx-accent-contrast'
                      : 'text-sx-ink-muted hover:text-sx-ink hover:bg-sx-surface'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </span>
                  {tab.id === 'inquiries' && newInquiriesCount > 0 && (
                    <span className="font-mono text-[11px] tabular-nums opacity-90">
                      ({newInquiriesCount})
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        <section className="lg:col-span-9 min-w-0">
          {effectiveTab === 'overview' && (
            <div className="space-y-6">
              {(pendingMediaCount > 0 || pendingStaffCount > 0 || newInquiriesCount > 0) && (
                <div className="p-4 rounded-lg bg-sx-heritage-soft border border-sx-heritage/30 text-sm text-sx-ink space-y-1">
                  <div className="font-semibold text-sx-heritage">Items Requiring Attention</div>
                  <div className="text-xs text-sx-ink-muted flex flex-wrap gap-x-4 gap-y-1">
                    {newInquiriesCount > 0 && <span>{newInquiriesCount} new contact inquiries</span>}
                    {pendingMediaCount > 0 && <span>{pendingMediaCount} media uploads awaiting approval</span>}
                    {pendingStaffCount > 0 && <span>{pendingStaffCount} staff profiles awaiting approval</span>}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {summaryStats.map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => {
                      if (visibleTabs.some((t) => t.id === stat.tab)) {
                        setActiveTab(stat.tab);
                      }
                    }}
                    className="p-5 rounded-lg bg-sx-surface-elevated border border-sx-line hover:border-sx-line-strong text-left transition-colors"
                  >
                    <div className="text-xs text-sx-ink-subtle">{stat.label}</div>
                    <div className="mt-1 font-mono text-2xl font-semibold text-sx-ink tabular-nums">
                      {stat.count}
                    </div>
                  </button>
                ))}
              </div>

              <div className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-3">
                <h2 className="font-serif text-lg font-semibold text-sx-ink">
                  Live Configuration Summary
                </h2>
                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <dt className="text-sx-ink-subtle">Active Color Palette</dt>
                    <dd className="mt-1 font-mono text-sx-ink">{data.settings.palette}</dd>
                  </div>
                  <div>
                    <dt className="text-sx-ink-subtle">Header Marquee Bar</dt>
                    <dd className="mt-1 font-medium text-sx-ink">
                      {data.settings.announcementTicker.enabled ? 'Enabled on Home Page' : 'Disabled'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sx-ink-subtle">Landing Page Welcome Popup</dt>
                    <dd className="mt-1 font-medium text-sx-ink">
                      {data.settings.welcomePopup.enabled
                        ? `Enabled (${data.settings.welcomePopup.layoutMode})`
                        : 'Disabled'}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}

          {effectiveTab === 'events' && <EventsAdminTab />}
          {effectiveTab === 'notices' && <NoticesAdminTab />}
          {effectiveTab === 'albums' && <AlbumsMediaAdminTab />}
          {effectiveTab === 'videos' && <VideosAdminTab />}
          {effectiveTab === 'results' && <ResultsAdminTab />}
          {effectiveTab === 'forms' && <FormsAdminTab />}
          {effectiveTab === 'staff' && <StaffAdminTab />}
          {effectiveTab === 'marquee' && <MarqueeTab />}
          {effectiveTab === 'popup' && <LandingPopupTab />}
          {effectiveTab === 'settings' && (
            <SchoolSettingsTab onJumpToTab={(target) => setActiveTab(target)} />
          )}
          {effectiveTab === 'roles' && <RolesAuditAdminTab />}
          {effectiveTab === 'inquiries' && <InquiriesDataTable />}
        </section>
      </div>
    </div>
  );
};
