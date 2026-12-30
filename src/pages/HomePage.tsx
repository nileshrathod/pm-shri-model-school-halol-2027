import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  ExternalLink,
  FileText,
  Images,
  Instagram,
  MapPin,
  Users,
  Youtube,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchoolData } from '../contexts/SchoolDataContext';
import { SchoolCrest } from '../components/SchoolCrest';
import { EditorialPlate } from '../components/EditorialPlate';
import { formatDateRange, formatDisplayDate, isNoticeActive } from '../lib/utils';
import type { SchoolDayStatus } from '../types/school';

export const HomePage: React.FC = () => {
  const { lang, t, bi } = useLanguage();
  const { data } = useSchoolData();
  const { settings } = data;

  const activeNotices = data.notices
    .filter((n) => n.published && isNoticeActive(n.expiryDate))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.publishedDate.localeCompare(a.publishedDate))
    .slice(0, 4);

  const visibleEvents = data.events
    .filter((e) => e.published)
    .sort((a, b) => b.startDate.localeCompare(a.startDate))
    .slice(0, 4);

  const visibleAlbums = data.albums.filter((a) => a.published).slice(0, 3);
  const visibleVideos = data.videos.filter((v) => v.published).slice(0, 3);
  const publishedFormsCount = data.forms.filter((f) => f.published).length;
  const approvedStaffCount = data.staff.filter((s) => s.approved).length;

  const statusLabel = (status: SchoolDayStatus) => {
    if (status === 'closed') return t('common.schoolClosed');
    if (status === 'half_day') return t('common.halfDay');
    return t('common.schoolOpen');
  };

  const audienceCards = [
    {
      title: t('home.audienceParents'),
      desc: t('home.audienceParentsDesc'),
      to: '/notices',
      cta: t('nav.notices'),
    },
    {
      title: t('home.audienceStudents'),
      desc: t('home.audienceStudentsDesc'),
      to: '/forms',
      cta: t('nav.forms'),
    },
    {
      title: t('home.audienceAlumni'),
      desc: t('home.audienceAlumniDesc'),
      to: '/gallery',
      cta: t('nav.gallery'),
    },
    {
      title: t('home.audienceVisitors'),
      desc: t('home.audienceVisitorsDesc'),
      to: '/contact',
      cta: t('nav.contact'),
    },
  ];

  return (
    <div className="space-y-16 lg:space-y-20 pb-8">
      {/* Editorial Hero Section */}
      <section className="border-b border-sx-line bg-sx-canvas">
        <div className="sx-container py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left Editorial Column */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="flex items-center gap-3.5">
                  <SchoolCrest size={52} />
                  <SchoolCrest
                    size={42}
                    showGsebEmblem
                    gsebLogoUrl={settings.gsebLogoUrl}
                  />
                  <div className="text-xs text-sx-ink-subtle leading-snug">
                    <div className="font-medium text-sx-heritage">{t('home.heroEyebrow')}</div>
                    <div className="font-mono tabular-nums mt-0.5">
                      {t('common.udise')}: {settings.udiseCode} · {t('common.estd')} {settings.establishedYear}
                    </div>
                  </div>
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl lg:text-[3.1rem] font-semibold text-sx-ink leading-[1.14] tracking-tight">
                  {bi(settings.schoolName)}
                </h1>

                <p className="text-base sm:text-lg text-sx-ink-muted leading-relaxed max-w-2xl">
                  {bi(settings.tagline)}
                </p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-sx-ink-subtle pt-1">
                  <span>{bi(settings.educationLevels)}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {lang === 'gu' ? 'માધ્યમ: ગુજરાતી' : 'Medium: Gujarati'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{lang === 'gu' ? 'પ્રતાપપુરા, હાલોલ' : 'Pratappura, Halol'}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/calendar"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-sx-accent text-sx-accent-contrast text-sm font-medium hover:bg-sx-accent-hover transition-colors whitespace-nowrap"
                >
                  <Calendar className="w-4 h-4" />
                  <span>{t('home.exploreCalendar')}</span>
                </Link>
                <Link
                  to="/gallery"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-sx-line-strong bg-sx-surface-elevated text-sx-ink text-sm font-medium hover:bg-sx-surface transition-colors whitespace-nowrap"
                >
                  <Images className="w-4 h-4" />
                  <span>{t('home.browseArchive')}</span>
                </Link>
              </div>
            </div>

            {/* Right Architectural Campus Plate — Real Full Campus Building Photo */}
            <div className="lg:col-span-5 flex">
              <EditorialPlate
                imageUrl="/assets/school/llLvMgA3LTc.jpg"
                alt={bi(settings.schoolName)}
                theme="campus"
                eyebrow={`GSEB · ${settings.udiseCode} · PIN ${settings.pinCode}`}
                title={bi(settings.schoolName)}
                subtitle={bi(settings.address)}
                showOverlayCaption
                aspectClass="aspect-[16/11] lg:aspect-auto lg:h-full w-full"
                className="rounded-lg"
              />
            </div>
          </div>

          {/* 4-Column Institutional Key Fact Strip */}
          <dl className="mt-10 pt-8 border-t border-sx-line grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <dt className="text-xs text-sx-ink-subtle">{lang === 'gu' ? 'શૈક્ષણિક ધોરણો' : 'Education Levels'}</dt>
              <dd className="mt-1 font-serif text-lg font-semibold text-sx-ink">
                {lang === 'gu' ? 'ધોરણ ૬ થી ૧૨' : 'Standards 6 to 12'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-sx-ink-subtle">{lang === 'gu' ? 'શિક્ષણ માધ્યમ' : 'Medium of Instruction'}</dt>
              <dd className="mt-1 font-serif text-lg font-semibold text-sx-ink">
                {bi(settings.mediumOfInstruction)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-sx-ink-subtle">{lang === 'gu' ? 'શાળા પ્રકાર' : 'Institution Type'}</dt>
              <dd className="mt-1 font-serif text-lg font-semibold text-sx-ink">
                {lang === 'gu' ? 'સરકારી સહ-શિક્ષણ' : 'Govt. Co-Educational'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-sx-ink-subtle">{t('common.udise')}</dt>
              <dd className="mt-1 font-mono text-lg font-semibold text-sx-ink tabular-nums">
                {settings.udiseCode}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 4 Audience Community Cards */}
      <section className="sx-container">
        <div className="flex items-end justify-between gap-4 mb-6">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-sx-ink">
            {t('home.audienceTitle')}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {audienceCards.map((card, index) => (
            <Link
              key={card.title}
              to={card.to}
              className="group p-6 rounded-lg bg-sx-surface-elevated border border-sx-line hover:border-sx-line-strong transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="font-mono text-xs text-sx-heritage tabular-nums">
                  0{index + 1}
                </div>
                <h3 className="mt-2 font-serif text-lg font-semibold text-sx-ink group-hover:text-sx-accent transition-colors">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm text-sx-ink-muted leading-relaxed">{card.desc}</p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-sx-accent">
                <span>{card.cta}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Notices & Upcoming Events Split */}
      <section className="sx-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Important Notices Preview */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-baseline justify-between gap-4 border-b border-sx-line pb-3">
              <h2 className="font-serif text-2xl font-semibold text-sx-ink">
                {t('home.noticesHeading')}
              </h2>
              <Link
                to="/notices"
                className="text-sm font-medium text-sx-accent hover:underline whitespace-nowrap"
              >
                {t('common.viewAll')}
              </Link>
            </div>

            <div className="divide-y divide-sx-line">
              {activeNotices.map((notice) => (
                <article key={notice.id} className="py-4 first:pt-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-sx-ink-subtle font-mono tabular-nums">
                    <span>{formatDisplayDate(notice.publishedDate, lang)}</span>
                    {notice.referenceNumber && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{notice.referenceNumber}</span>
                      </>
                    )}
                    {notice.pinned && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-sans font-medium text-sx-heritage">{t('common.pinned')}</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-serif text-lg font-medium text-sx-ink leading-snug">
                    {bi(notice.title)}
                  </h3>
                  <p className="text-sm text-sx-ink-muted line-clamp-2 leading-relaxed">
                    {bi(notice.body)}
                  </p>
                  {notice.attachmentUrl && (
                    <a
                      href={notice.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-sx-accent hover:underline pt-1"
                    >
                      <span>{bi(notice.attachmentLabel) || t('common.openExternal')}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>

          {/* Upcoming & Recent Events Preview */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-baseline justify-between gap-4 border-b border-sx-line pb-3">
              <h2 className="font-serif text-2xl font-semibold text-sx-ink">
                {t('home.eventsHeading')}
              </h2>
              <Link
                to="/events"
                className="text-sm font-medium text-sx-accent hover:underline whitespace-nowrap"
              >
                {t('common.viewAll')}
              </Link>
            </div>

            <div className="divide-y divide-sx-line">
              {visibleEvents.map((event) => (
                <article key={event.id} className="py-4 first:pt-1">
                  <Link to={`/events/${event.id}`} className="group block space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-sx-ink-subtle font-mono tabular-nums">
                      <span>{formatDateRange(event.startDate, event.endDate, lang)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans font-medium text-sx-heritage">
                        {statusLabel(event.schoolStatus)}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg font-medium text-sx-ink group-hover:text-sx-accent transition-colors leading-snug">
                      {bi(event.title)}
                    </h3>
                    <p className="text-sm text-sx-ink-muted line-clamp-2 leading-relaxed">
                      {bi(event.summary)}
                    </p>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Photo Archive Preview */}
      <section className="sx-container space-y-6">
        <div className="flex items-baseline justify-between gap-4 border-b border-sx-line pb-3">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-sx-ink">
            {t('home.galleryHeading')}
          </h2>
          <Link
            to="/gallery"
            className="text-sm font-medium text-sx-accent hover:underline whitespace-nowrap"
          >
            {t('common.viewAll')}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visibleAlbums.map((album) => {
            const count = data.mediaAssets.filter((m) => m.albumId === album.id && m.approved).length;
            return (
              <Link
                key={album.id}
                to={`/gallery/${album.id}`}
                className="group rounded-lg bg-sx-surface-elevated border border-sx-line overflow-hidden hover:border-sx-line-strong transition-colors flex flex-col"
              >
                <EditorialPlate
                  imageUrl={album.coverImageUrl}
                  alt={bi(album.title)}
                  theme={album.coverVisualTheme || 'campus'}
                  eyebrow={`${album.year} · ${album.category}`}
                  title={bi(album.title)}
                  aspectClass="aspect-[16/10]"
                  objectPositionClass="object-top"
                  className="border-0 border-b border-sx-line rounded-none"
                />
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="text-xs font-mono text-sx-ink-subtle tabular-nums">
                      {album.year} · {album.category} · {count} {t('gallery.photosCount')}
                    </div>
                    <h3 className="mt-1.5 font-serif text-lg font-semibold text-sx-ink group-hover:text-sx-accent transition-colors leading-snug">
                      {bi(album.title)}
                    </h3>
                    <p className="mt-1.5 text-sm text-sx-ink-muted line-clamp-2">
                      {bi(album.description)}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* YouTube Channel & Videos + Forms / Staff Cards */}
      <section className="sx-container space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* YouTube Channel & Videos Preview */}
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-sx-line pb-3">
              <h2 className="font-serif text-2xl font-semibold text-sx-ink">
                {t('home.videosHeading')}
              </h2>
              <Link to="/videos" className="text-sm font-medium text-sx-accent hover:underline">
                {t('common.viewAll')}
              </Link>
            </div>

            <div className="divide-y divide-sx-line">
              {visibleVideos.map((vid) => {
                const thumbSrc =
                  vid.videoType !== 'channel' && vid.youtubeId
                    ? `/assets/school/${vid.youtubeId}.jpg`
                    : '';
                return (
                  <div key={vid.id} className="py-3.5 first:pt-0 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      {thumbSrc && (
                        <Link
                          to="/videos"
                          className="shrink-0 w-24 sm:w-28 aspect-video rounded overflow-hidden border border-sx-line bg-sx-surface relative group"
                        >
                          <img
                            src={thumbSrc}
                            alt={bi(vid.title)}
                            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                        </Link>
                      )}
                      <div className="space-y-1 min-w-0">
                        <div className="text-xs font-mono text-sx-ink-subtle">
                          {vid.category} · {formatDisplayDate(vid.publishedDate, lang)}
                        </div>
                        <h3 className="font-serif text-base font-semibold text-sx-ink leading-snug">
                          {bi(vid.title)}
                        </h3>
                        <p className="text-sm text-sx-ink-muted line-clamp-2">{bi(vid.description)}</p>
                      </div>
                    </div>
                    <a
                      href={vid.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-sx-line bg-sx-surface text-xs font-medium text-sx-ink hover:border-sx-line-strong transition-colors whitespace-nowrap"
                    >
                      <Youtube className="w-4 h-4 text-sx-heritage" />
                      <span>{t('common.openExternal')}</span>
                    </a>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-sm">
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-medium text-sx-accent hover:underline"
              >
                <Youtube className="w-4 h-4" />
                <span>YouTube ({settings.youtubeHandle})</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <span className="text-sx-line-strong" aria-hidden="true">
                ·
              </span>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-medium text-sx-accent hover:underline"
              >
                <Instagram className="w-4 h-4" />
                <span>Instagram ({settings.instagramHandle})</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Forms Summary & Staff Directory Cards */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="p-6 sm:p-7 rounded-lg bg-sx-surface-elevated border border-sx-line flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-mono text-sx-heritage tabular-nums">
                  {publishedFormsCount} {t('nav.forms')}
                </div>
                <h2 className="font-serif text-xl font-semibold text-sx-ink">
                  {t('home.formsHeading')}
                </h2>
                <p className="text-sm text-sx-ink-muted leading-relaxed">
                  {t('home.formsSummary')}
                </p>
              </div>
              <Link
                to="/forms"
                className="inline-flex items-center gap-2 text-sm font-medium text-sx-accent hover:underline"
              >
                <FileText className="w-4 h-4" />
                <span>{t('nav.forms')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="p-6 sm:p-7 rounded-lg bg-sx-surface-elevated border border-sx-line flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-mono text-sx-heritage tabular-nums">
                  {approvedStaffCount} {lang === 'gu' ? 'શિક્ષકગણ અને આચાર્યશ્રી' : 'Faculty & Leadership'}
                </div>
                <h2 className="font-serif text-xl font-semibold text-sx-ink">
                  {t('home.staffHeading')}
                </h2>
                <p className="text-sm text-sx-ink-muted leading-relaxed">
                  {t('home.staffSummary')}
                </p>
              </div>
              <Link
                to="/staff"
                className="inline-flex items-center gap-2 text-sm font-medium text-sx-accent hover:underline"
              >
                <Users className="w-4 h-4" />
                <span>{t('nav.staff')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Leadership Message, Heritage Summary & Campus Location */}
      <section className="sx-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Leadership Message */}
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-lg bg-sx-surface border border-sx-line space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-sx-ink-subtle">
              <span className="font-medium text-sx-heritage">{t('home.leadershipHeading')}</span>
              <span>
                {settings.leadershipMessage.approved
                  ? t('common.verified')
                  : t('common.pendingOffice')}
              </span>
            </div>

            <blockquote className="font-serif text-xl sm:text-2xl italic text-sx-ink leading-snug border-y border-sx-line py-4">
              “{bi(settings.leadershipMessage.quote)}”
            </blockquote>

            <p className="text-sm text-sx-ink-muted leading-relaxed">
              {bi(settings.leadershipMessage.body)}
            </p>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-sx-ink">
                  {bi(settings.leadershipMessage.authorName)}
                </div>
                <div className="text-xs text-sx-ink-subtle">
                  {bi(settings.leadershipMessage.authorRole)}
                </div>
              </div>
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-sx-accent hover:underline"
              >
                <span>{t('home.heritageHeading')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Campus Location Card */}
          <div className="lg:col-span-5 p-6 sm:p-8 rounded-lg bg-sx-surface-elevated border border-sx-line flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <h2 className="font-serif text-2xl font-semibold text-sx-ink">
                {t('home.locationHeading')}
              </h2>
              <p className="text-sm text-sx-ink-muted leading-relaxed">
                {bi(settings.address)}
              </p>
              <dl className="pt-2 space-y-2 text-xs border-t border-sx-line">
                <div className="flex justify-between gap-4">
                  <dt className="text-sx-ink-subtle">{t('contact.udiseLabel')}</dt>
                  <dd className="font-mono text-sx-ink tabular-nums">{settings.udiseCode}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-sx-ink-subtle">{t('contact.coordsLabel')}</dt>
                  <dd className="font-mono text-sx-ink tabular-nums">
                    {settings.latitude}° N, {settings.longitude}° E
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-sx-ink-subtle">{t('contact.phoneLabel')}</dt>
                  <dd className="text-sx-ink text-right">
                    {settings.phone || t('common.pendingOffice')}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-sx-accent text-sx-accent-contrast text-sm font-medium hover:bg-sx-accent-hover transition-colors whitespace-nowrap"
              >
                <MapPin className="w-4 h-4" />
                <span>{t('common.openMaps')}</span>
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md border border-sx-line bg-sx-surface text-sm font-medium text-sx-ink hover:border-sx-line-strong transition-colors whitespace-nowrap"
              >
                <span>{t('nav.contact')}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
