import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Download, ExternalLink, MapPin } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchoolData } from '../contexts/SchoolDataContext';
import { buildGoogleCalendarUrl, downloadIcsFile, formatDateRange } from '../lib/utils';
import type { EventCategory, SchoolDayStatus } from '../types/school';

const CATEGORIES: Array<EventCategory | 'all'> = [
  'all',
  'academic',
  'national',
  'holiday',
  'vacation',
  'exam',
  'sports',
  'cultural',
  'workshop',
];

export const EventsPage: React.FC = () => {
  const { lang, t, bi } = useLanguage();
  const { data } = useSchoolData();
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | 'all'>('all');

  const events = useMemo(() => {
    return data.events
      .filter((e) => e.published)
      .filter((e) => selectedCategory === 'all' || e.category === selectedCategory)
      .sort((a, b) => b.startDate.localeCompare(a.startDate));
  }, [data.events, selectedCategory]);

  const statusText = (status: SchoolDayStatus) => {
    if (status === 'closed') return t('common.schoolClosed');
    if (status === 'half_day') return t('common.halfDay');
    return t('common.schoolOpen');
  };

  return (
    <div className="sx-container py-10 lg:py-14 space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-sx-line pb-6">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-sx-ink">
            {t('events.title')}
          </h1>
          <p className="text-sm sm:text-base text-sx-ink-muted leading-relaxed">
            {t('events.subtitle')}
          </p>
        </div>
        <Link
          to="/calendar"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-sx-accent text-sx-accent-contrast text-sm font-medium hover:bg-sx-accent-hover transition-colors whitespace-nowrap self-start md:self-auto"
        >
          <Calendar className="w-4 h-4" />
          <span>{t('events.viewCalendar')}</span>
        </Link>
      </header>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-lg bg-sx-surface border border-sx-line w-fit">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-sx-surface-elevated text-sx-accent shadow-xs border border-sx-line'
                : 'text-sx-ink-muted hover:text-sx-ink'
            }`}
          >
            {cat === 'all' ? t('events.filterAll') : cat}
          </button>
        ))}
      </div>

      {/* Events List */}
      {events.length === 0 ? (
        <div className="p-10 text-center rounded-lg border border-sx-line bg-sx-surface-elevated text-sm text-sx-ink-muted">
          {t('common.noResults')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((event) => (
            <article
              key={event.id}
              className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-line flex flex-col justify-between space-y-5"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-sx-ink-subtle tabular-nums">
                  <span>{formatDateRange(event.startDate, event.endDate, lang)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize font-sans">{event.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-sans font-semibold text-sx-heritage">
                    {statusText(event.schoolStatus)}
                  </span>
                </div>

                <h2 className="font-serif text-xl font-semibold text-sx-ink leading-snug">
                  <Link to={`/events/${event.id}`} className="hover:text-sx-accent transition-colors">
                    {bi(event.title)}
                  </Link>
                </h2>

                <p className="text-sm text-sx-ink-muted leading-relaxed">
                  {bi(event.summary)}
                </p>

                <div className="flex items-center gap-1.5 text-xs text-sx-ink-subtle pt-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{bi(event.location)}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-sx-line flex flex-wrap items-center justify-between gap-3 text-xs">
                <Link
                  to={`/events/${event.id}`}
                  className="font-medium text-sx-accent hover:underline"
                >
                  {t('common.readMore')}
                </Link>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={buildGoogleCalendarUrl(event, lang, bi(data.settings.schoolName))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sx-ink-muted hover:text-sx-ink"
                  >
                    <span>Google Calendar</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => downloadIcsFile(event, lang, bi(data.settings.schoolName))}
                    className="inline-flex items-center gap-1 text-sx-ink-muted hover:text-sx-ink"
                  >
                    <Download className="w-3 h-3" />
                    <span>.ics</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
