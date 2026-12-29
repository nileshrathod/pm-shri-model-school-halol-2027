import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Download, ExternalLink } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchoolData } from '../contexts/SchoolDataContext';
import { buildGoogleCalendarUrl, downloadIcsFile, formatDateRange } from '../lib/utils';
import type { SchoolEvent } from '../types/school';

const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_GU = ['રવિ', 'સોમ', 'મંગળ', 'બુધ', 'ગુરુ', 'શુક્ર', 'શનિ'];

function ymd(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export const CalendarPage: React.FC = () => {
  const { lang, t, bi } = useLanguage();
  const { data } = useSchoolData();

  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth()); // 0-indexed

  const publishedEvents = useMemo(
    () => data.events.filter((e) => e.published),
    [data.events]
  );

  const monthLabel = useMemo(() => {
    return new Intl.DateTimeFormat(lang === 'gu' ? 'gu-IN' : 'en-IN', {
      month: 'long',
      year: 'numeric',
    }).format(new Date(viewYear, viewMonth, 1));
  }, [lang, viewYear, viewMonth]);

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; dateStr: string | null; events: SchoolEvent[] }> = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ day: null, dateStr: null, events: [] });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = ymd(viewYear, viewMonth, d);
      const dayEvents = publishedEvents.filter(
        (ev) => dateStr >= ev.startDate && dateStr <= (ev.endDate || ev.startDate)
      );
      cells.push({ day: d, dateStr, events: dayEvents });
    }
    return cells;
  }, [viewYear, viewMonth, publishedEvents]);

  const monthEvents = useMemo(() => {
    const monthStart = ymd(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const monthEnd = ymd(viewYear, viewMonth, daysInMonth);
    return publishedEvents
      .filter((ev) => ev.startDate <= monthEnd && (ev.endDate || ev.startDate) >= monthStart)
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [viewYear, viewMonth, publishedEvents]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const today = new Date();
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
  };

  const todayStr = ymd(now.getFullYear(), now.getMonth(), now.getDate());
  const weekdays = lang === 'gu' ? WEEKDAYS_GU : WEEKDAYS_EN;

  return (
    <div className="sx-container py-10 lg:py-14 space-y-10">
      <header className="max-w-3xl space-y-2 border-b border-sx-line pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-sx-ink">
          {t('calendar.title')}
        </h1>
        <p className="text-sm sm:text-base text-sx-ink-muted leading-relaxed">
          {t('calendar.subtitle')}
        </p>
      </header>

      {/* Calendar Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label={t('common.previous')}
            className="h-10 w-10 inline-flex items-center justify-center rounded-md border border-sx-line bg-sx-surface-elevated text-sx-ink hover:bg-sx-surface transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-sx-ink min-w-[12rem] text-center">
            {monthLabel}
          </h2>
          <button
            type="button"
            onClick={goNextMonth}
            aria-label={t('common.next')}
            className="h-10 w-10 inline-flex items-center justify-center rounded-md border border-sx-line bg-sx-surface-elevated text-sx-ink hover:bg-sx-surface transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goToday}
            className="ml-2 h-10 px-3.5 rounded-md border border-sx-line bg-sx-surface-elevated text-xs font-medium text-sx-ink hover:bg-sx-surface transition-colors"
          >
            {t('calendar.today')}
          </button>
        </div>

        {/* Text Legend (No Hue-Only Signaling) */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-sx-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-sx-accent-soft border border-sx-accent" />
            <span>{t('common.schoolOpen')}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-sx-heritage-soft border border-sx-heritage" />
            <span>{t('common.halfDay')}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-red-600/15 border border-red-600/50" />
            <span>{t('common.schoolClosed')}</span>
          </span>
        </div>
      </div>

      {/* Monthly Grid */}
      <div className="rounded-lg border border-sx-line bg-sx-surface-elevated overflow-x-auto">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-7 border-b border-sx-line bg-sx-surface">
            {weekdays.map((dayName) => (
              <div
                key={dayName}
                className="py-2.5 px-3 text-xs font-semibold text-sx-ink-subtle text-center"
              >
                {dayName}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-sx-line">
            {calendarCells.map((cell, idx) => {
              const isToday = cell.dateStr === todayStr;
              return (
                <div
                  key={idx}
                  className={`min-h-[92px] p-2.5 flex flex-col gap-1.5 ${
                    cell.day === null ? 'bg-sx-surface/40' : ''
                  }`}
                >
                  {cell.day !== null && (
                    <>
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            isToday
                              ? 'px-1.5 py-0.5 rounded bg-sx-accent text-sx-accent-contrast font-semibold'
                              : 'text-sx-ink-muted'
                          }`}
                        >
                          {cell.day}
                        </span>
                      </div>

                      <div className="space-y-1">
                        {cell.events.slice(0, 2).map((ev) => {
                          const tone =
                            ev.schoolStatus === 'closed'
                              ? 'bg-red-600/12 text-red-800 dark:text-red-300 border-red-600/30'
                              : ev.schoolStatus === 'half_day'
                                ? 'bg-sx-heritage-soft text-sx-heritage border-sx-heritage/35'
                                : 'bg-sx-accent-soft text-sx-accent border-sx-accent/30';

                          return (
                            <Link
                              key={ev.id}
                              to={`/events/${ev.id}`}
                              className={`block px-1.5 py-1 rounded text-[11px] leading-tight border truncate hover:opacity-85 transition-opacity ${tone}`}
                              title={bi(ev.title)}
                            >
                              {bi(ev.title)}
                            </Link>
                          );
                        })}
                        {cell.events.length > 2 && (
                          <div className="text-[10px] font-mono text-sx-ink-subtle pl-1">
                            +{cell.events.length - 2} more
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Scheduled Events List for Active Month with Google Calendar + .ics Exports */}
      <section className="space-y-4">
        <h3 className="font-serif text-2xl font-semibold text-sx-ink">
          {t('calendar.monthEvents')}
        </h3>

        {monthEvents.length === 0 ? (
          <p className="p-6 rounded-lg border border-sx-line bg-sx-surface-elevated text-sm text-sx-ink-muted">
            {t('calendar.noMonthEvents')}
          </p>
        ) : (
          <div className="divide-y divide-sx-line rounded-lg border border-sx-line bg-sx-surface-elevated">
            {monthEvents.map((event) => {
              const statusText =
                event.schoolStatus === 'closed'
                  ? t('common.schoolClosed')
                  : event.schoolStatus === 'half_day'
                    ? t('common.halfDay')
                    : t('common.schoolOpen');

              return (
                <div
                  key={event.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-sx-ink-subtle tabular-nums">
                      <span>{formatDateRange(event.startDate, event.endDate, lang)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans font-semibold text-sx-heritage">{statusText}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans capitalize">{event.category}</span>
                    </div>
                    <h4 className="font-serif text-lg font-semibold text-sx-ink">
                      <Link to={`/events/${event.id}`} className="hover:text-sx-accent transition-colors">
                        {bi(event.title)}
                      </Link>
                    </h4>
                    <p className="text-sm text-sx-ink-muted">{bi(event.summary)}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <a
                      href={buildGoogleCalendarUrl(event, lang, bi(data.settings.schoolName))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium hover:bg-sx-accent-hover transition-colors whitespace-nowrap"
                    >
                      <span>{t('common.addToGoogleCal')}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => downloadIcsFile(event, lang, bi(data.settings.schoolName))}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-sx-line-strong bg-sx-surface text-xs font-medium text-sx-ink hover:bg-sx-canvas transition-colors whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t('common.downloadIcs')}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
