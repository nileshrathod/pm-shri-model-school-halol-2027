import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Download, ExternalLink, Images, MapPin, Youtube } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchoolData } from '../contexts/SchoolDataContext';
import { buildGoogleCalendarUrl, downloadIcsFile, formatDateRange } from '../lib/utils';

export const EventDetailPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const { lang, t, bi } = useLanguage();
  const { data } = useSchoolData();

  const event = data.events.find((e) => e.id === eventId && e.published);

  if (!event) {
    return (
      <div className="sx-container py-16 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold text-sx-ink">{t('notFound.title')}</h1>
        <Link to="/events" className="inline-flex items-center gap-2 text-sm font-medium text-sx-accent hover:underline">
          <ArrowLeft className="w-4 h-4" />
          <span>{t('nav.events')}</span>
        </Link>
      </div>
    );
  }

  const linkedAlbum = event.linkedAlbumId
    ? data.albums.find((a) => a.id === event.linkedAlbumId && a.published)
    : undefined;

  const linkedVideo = event.linkedVideoId
    ? data.videos.find((v) => v.id === event.linkedVideoId && v.published)
    : undefined;

  const statusText =
    event.schoolStatus === 'closed'
      ? t('common.schoolClosed')
      : event.schoolStatus === 'half_day'
        ? t('common.halfDay')
        : t('common.schoolOpen');

  return (
    <div className="sx-container py-10 lg:py-14 space-y-10">
      <div>
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-sm text-sx-ink-muted hover:text-sx-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('nav.events')}</span>
        </Link>
      </div>

      <article className="max-w-3xl space-y-6">
        <div className="space-y-3 border-b border-sx-line pb-6">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono text-sx-ink-subtle tabular-nums">
            <span>{formatDateRange(event.startDate, event.endDate, lang)}</span>
            {event.timeRange && (
              <>
                <span aria-hidden="true">·</span>
                <span>{event.timeRange}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="capitalize font-sans">{event.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-sans font-semibold text-sx-heritage">{statusText}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-sx-ink leading-tight">
            {bi(event.title)}
          </h1>

          <div className="flex items-center gap-2 text-sm text-sx-ink-muted">
            <MapPin className="w-4 h-4 text-sx-heritage shrink-0" />
            <span>{bi(event.location)}</span>
          </div>
        </div>

        <p className="text-base text-sx-ink leading-relaxed">{bi(event.description)}</p>

        {/* Calendar Export Controls */}
        <div className="pt-4 flex flex-wrap items-center gap-3">
          <a
            href={buildGoogleCalendarUrl(event, lang, bi(data.settings.schoolName))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-sx-accent text-sx-accent-contrast text-sm font-medium hover:bg-sx-accent-hover transition-colors whitespace-nowrap"
          >
            <Calendar className="w-4 h-4" />
            <span>{t('common.addToGoogleCal')}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={() => downloadIcsFile(event, lang, bi(data.settings.schoolName))}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-sx-line-strong bg-sx-surface-elevated text-sx-ink text-sm font-medium hover:bg-sx-surface transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{t('common.downloadIcs')}</span>
          </button>
        </div>

        {/* Linked Album / Video */}
        {(linkedAlbum || linkedVideo) && (
          <section className="pt-8 border-t border-sx-line space-y-4">
            <h2 className="font-serif text-xl font-semibold text-sx-ink">
              {t('events.linkedMedia')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {linkedAlbum && (
                <Link
                  to={`/gallery/${linkedAlbum.id}`}
                  className="p-4 rounded-lg bg-sx-surface-elevated border border-sx-line hover:border-sx-line-strong transition-colors flex items-start gap-3"
                >
                  <Images className="w-5 h-5 text-sx-accent shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs text-sx-ink-subtle">{t('nav.gallery')}</div>
                    <div className="font-serif text-base font-medium text-sx-ink mt-0.5">
                      {bi(linkedAlbum.title)}
                    </div>
                  </div>
                </Link>
              )}

              {linkedVideo && (
                <a
                  href={linkedVideo.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 rounded-lg bg-sx-surface-elevated border border-sx-line hover:border-sx-line-strong transition-colors flex items-start gap-3"
                >
                  <Youtube className="w-5 h-5 text-sx-heritage shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs text-sx-ink-subtle">{t('nav.videos')}</div>
                    <div className="font-serif text-base font-medium text-sx-ink mt-0.5">
                      {bi(linkedVideo.title)}
                    </div>
                  </div>
                </a>
              )}
            </div>
          </section>
        )}
      </article>
    </div>
  );
};
