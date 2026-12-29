import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Sun,
  Moon,
  Menu,
  X,
  Maximize2,
  Minimize2,
  MapPin,
  ExternalLink,
  Youtube,
  Instagram,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { useSchoolData } from '../contexts/SchoolDataContext';
import { SchoolCrest } from './SchoolCrest';
import { AnnouncementTicker } from './AnnouncementTicker';
import { WelcomePopupModal } from './WelcomePopupModal';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { lang, toggleLang, t, bi } = useLanguage();
  const { theme, toggleTheme, layout, toggleLayout } = useTheme();
  const { data } = useSchoolData();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  const primaryLinks = [
    { to: '/about', label: t('nav.about') },
    { to: '/events', label: t('nav.events') },
    { to: '/gallery', label: t('nav.gallery') },
    { to: '/staff', label: t('nav.staff') },
    { to: '/contact', label: t('nav.contact') },
  ];

  const secondaryLinks = [
    { to: '/notices', label: t('nav.notices') },
    { to: '/calendar', label: t('nav.calendar') },
    { to: '/videos', label: t('nav.videos') },
    { to: '/results', label: t('nav.results') },
    { to: '/forms', label: t('nav.forms') },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-sx-canvas text-sx-ink">
      {/* Sticky Single-Row 3-Zone Header */}
      <header className="sticky top-0 z-40 bg-sx-canvas/95 backdrop-blur-sm border-b border-sx-line">
        <div className="sx-container h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Crest + School Short Name */}
          <Link
            to="/"
            className="inline-flex items-center gap-3 shrink-0 group focus-visible:rounded-md"
          >
            <SchoolCrest size={36} />
            <span className="font-serif text-base sm:text-lg font-semibold tracking-tight text-sx-ink whitespace-nowrap">
              {bi(data.settings.shortName)}
            </span>
          </Link>

          {/* Zone 2: 5 Primary Desktop Nav Links */}
          <nav
            className="hidden lg:flex items-center gap-7 text-sm font-medium"
            aria-label="Primary navigation"
          >
            {primaryLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    isActive
                      ? 'text-sx-accent border-sx-accent'
                      : 'text-sx-ink-muted border-transparent hover:text-sx-ink hover:border-sx-line-strong'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Language, Desktop Layout Width, Light/Dark & Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              className="h-9 px-3 rounded-md border border-sx-line bg-sx-surface-elevated text-xs font-medium text-sx-ink hover:bg-sx-surface transition-colors whitespace-nowrap shrink-0"
              aria-label="Switch language"
            >
              {t('nav.switchLanguage')}
            </button>

            <button
              type="button"
              onClick={toggleLayout}
              className="hidden xl:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-md border border-sx-line bg-sx-surface-elevated text-xs font-medium text-sx-ink-muted hover:text-sx-ink hover:bg-sx-surface transition-colors whitespace-nowrap shrink-0"
              title={layout === 'standard' ? 'Switch to Wide Desktop Layout' : 'Switch to Standard Desktop Layout'}
            >
              {layout === 'standard' ? (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>{t('nav.wideWidth')}</span>
                </>
              ) : (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>{t('nav.standardWidth')}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-sx-line bg-sx-surface-elevated text-sx-ink-muted hover:text-sx-ink hover:bg-sx-surface transition-colors shrink-0"
              aria-label={theme === 'light' ? t('nav.darkMode') : t('nav.lightMode')}
              title={theme === 'light' ? t('nav.darkMode') : t('nav.lightMode')}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-md border border-sx-line bg-sx-surface-elevated text-sx-ink hover:bg-sx-surface transition-colors shrink-0"
              aria-label={mobileOpen ? t('nav.close') : t('nav.menu')}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Quiet Desktop Secondary Sub-Bar */}
        <div className="hidden lg:block border-t border-sx-line bg-sx-surface/65">
          <div className="sx-container h-9 flex items-center justify-between gap-4 text-xs">
            <nav className="flex items-center gap-2 text-sx-ink-muted" aria-label="Secondary navigation">
              {secondaryLinks.map((item, idx) => (
                <React.Fragment key={item.to}>
                  {idx > 0 && (
                    <span className="text-sx-line-strong" aria-hidden="true">
                      ·
                    </span>
                  )}
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `whitespace-nowrap transition-colors ${
                        isActive ? 'text-sx-accent font-semibold' : 'hover:text-sx-ink'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </React.Fragment>
              ))}
            </nav>

            <div className="font-mono text-sx-ink-subtle tabular-nums whitespace-nowrap">
              {t('common.udise')}: {data.settings.udiseCode} · {t('common.estd')} {data.settings.establishedYear}
            </div>
          </div>
        </div>

        {/* Mobile Drawer — Intentionally omits Administrator Portal link */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-sx-line bg-sx-surface-elevated px-4 py-5 space-y-5">
            <nav className="grid grid-cols-1 gap-1" aria-label="Mobile navigation">
              <Link
                to="/"
                className="px-3 py-2.5 rounded-md text-sm font-medium text-sx-ink hover:bg-sx-surface"
              >
                {t('nav.home')}
              </Link>
              {primaryLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-md text-sm font-medium ${
                      isActive ? 'bg-sx-accent-soft text-sx-accent' : 'text-sx-ink hover:bg-sx-surface'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="pt-4 border-t border-sx-line">
              <div className="grid grid-cols-2 gap-1.5">
                {secondaryLinks.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `px-3 py-2 rounded-md text-xs font-medium ${
                        isActive ? 'bg-sx-accent-soft text-sx-accent' : 'text-sx-ink-muted hover:bg-sx-surface'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
              <p className="mt-4 px-3 font-mono text-xs text-sx-ink-subtle tabular-nums">
                {t('common.udise')}: {data.settings.udiseCode}
              </p>
            </div>
          </div>
        )}
      </header>

      {/* Scrolling Marquee Bar directly below header on public pages */}
      {!isAdminRoute && <AnnouncementTicker />}

      {/* Landing Page Welcome Popup Modal (waits for loading === false) */}
      {!isAdminRoute && <WelcomePopupModal />}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Institutional 3-Column Footer */}
      <footer className="mt-16 border-t border-sx-line bg-sx-surface text-sx-ink">
        <div className="sx-container py-12 lg:py-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
            {/* Column 1: Identity, Crest, Address & Coordinates */}
            <div className="space-y-4">
              <div className="flex items-start gap-3.5">
                <SchoolCrest size={44} />
                <div>
                  <h2 className="font-serif text-lg font-semibold leading-snug text-sx-ink">
                    {bi(data.settings.schoolName)}
                  </h2>
                  <p className="text-xs text-sx-ink-muted mt-0.5">
                    {bi(data.settings.schoolType)} · {bi(data.settings.educationLevels)}
                  </p>
                </div>
              </div>

              <p className="text-sm text-sx-ink-muted leading-relaxed">
                {bi(data.settings.address)}
              </p>

              <div className="text-xs font-mono text-sx-ink-subtle space-y-1 tabular-nums">
                <div>
                  {t('common.udise')}: {data.settings.udiseCode} · PIN: {data.settings.pinCode}
                </div>
                <div>
                  {data.settings.latitude}° N, {data.settings.longitude}° E
                </div>
              </div>

              <a
                href={data.settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-sx-accent hover:underline"
              >
                <MapPin className="w-4 h-4" />
                <span>{t('common.openMaps')}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Column 2: Full Website Navigation */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h3 className="text-xs font-semibold text-sx-ink-subtle tracking-wide mb-3.5">
                  {t('footer.navigation')}
                </h3>
                <ul className="space-y-2.5 text-sm">
                  <li>
                    <Link to="/" className="text-sx-ink-muted hover:text-sx-ink transition-colors">
                      {t('nav.home')}
                    </Link>
                  </li>
                  {primaryLinks.map((item) => (
                    <li key={item.to}>
                      <Link to={item.to} className="text-sx-ink-muted hover:text-sx-ink transition-colors">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-sx-ink-subtle tracking-wide mb-3.5">
                  {t('footer.resources')}
                </h3>
                <ul className="space-y-2.5 text-sm">
                  {secondaryLinks.map((item) => (
                    <li key={item.to}>
                      <Link to={item.to} className="text-sx-ink-muted hover:text-sx-ink transition-colors">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Column 3: Official Channels, GSEB Affiliation & Administrator Portal */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-sx-ink-subtle tracking-wide">
                {t('footer.officialLinks')}
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a
                    href={data.settings.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sx-ink-muted hover:text-sx-ink transition-colors"
                  >
                    <Youtube className="w-4 h-4 text-sx-heritage" />
                    <span>YouTube ({data.settings.youtubeHandle})</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                  </a>
                </li>
                <li>
                  <a
                    href={data.settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sx-ink-muted hover:text-sx-ink transition-colors"
                  >
                    <Instagram className="w-4 h-4 text-sx-heritage" />
                    <span>Instagram ({data.settings.instagramHandle})</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                  </a>
                </li>
                <li>
                  <a
                    href={data.settings.gsebPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sx-ink-muted hover:text-sx-ink transition-colors"
                  >
                    <span>GSEB Official Portal (gseb.org)</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                  </a>
                </li>
              </ul>

              <div className="pt-3 border-t border-sx-line flex flex-wrap items-center gap-4 text-sm">
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 font-medium text-sx-accent hover:underline"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{t('nav.adminPortal')}</span>
                </Link>

                <button
                  type="button"
                  onClick={toggleLang}
                  className="text-sx-ink-muted hover:text-sx-ink underline underline-offset-4 text-xs"
                >
                  {lang === 'en' ? 'ગુજરાતીમાં જુઓ' : 'Switch to English'}
                </button>
              </div>
            </div>
          </div>

          {/* Safeguarding Note & Copyright */}
          <div className="mt-10 pt-6 border-t border-sx-line flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-sx-ink-subtle leading-relaxed">
            <p className="max-w-3xl">{t('footer.safeguarding')}</p>
            <p className="font-mono whitespace-nowrap shrink-0">
              © {new Date().getFullYear()} {t('footer.copyright')}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
