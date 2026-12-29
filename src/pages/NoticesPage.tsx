import React, { useMemo, useState } from 'react';
import { ExternalLink, Pin } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchoolData } from '../contexts/SchoolDataContext';
import { formatDisplayDate, isNoticeActive } from '../lib/utils';
import type { NoticeCategory } from '../types/school';

const CATEGORIES: Array<NoticeCategory | 'all'> = [
  'all',
  'general',
  'admission',
  'exam',
  'scholarship',
  'holiday',
  'circular',
];

export const NoticesPage: React.FC = () => {
  const { lang, t, bi } = useLanguage();
  const { data } = useSchoolData();
  const [category, setCategory] = useState<NoticeCategory | 'all'>('all');

  const notices = useMemo(() => {
    return data.notices
      .filter((n) => n.published && isNoticeActive(n.expiryDate))
      .filter((n) => category === 'all' || n.category === category)
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.publishedDate.localeCompare(a.publishedDate));
  }, [data.notices, category]);

  return (
    <div className="sx-container py-10 lg:py-14 space-y-8">
      <header className="max-w-3xl space-y-2 border-b border-sx-line pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-sx-ink">
          {t('notices.title')}
        </h1>
        <p className="text-sm sm:text-base text-sx-ink-muted leading-relaxed">
          {t('notices.subtitle')}
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-lg bg-sx-surface border border-sx-line w-fit">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors whitespace-nowrap ${
              category === cat
                ? 'bg-sx-surface-elevated text-sx-accent border border-sx-line'
                : 'text-sx-ink-muted hover:text-sx-ink'
            }`}
          >
            {cat === 'all' ? t('notices.allCategories') : cat}
          </button>
        ))}
      </div>

      {notices.length === 0 ? (
        <div className="p-10 text-center rounded-lg border border-sx-line bg-sx-surface-elevated text-sm text-sx-ink-muted">
          {t('common.noResults')}
        </div>
      ) : (
        <div className="space-y-5">
          {notices.map((notice) => (
            <article
              key={notice.id}
              className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-sx-ink-subtle font-mono tabular-nums">
                <div className="flex flex-wrap items-center gap-2">
                  <span>{formatDisplayDate(notice.publishedDate, lang)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize font-sans">{notice.category}</span>
                  {notice.referenceNumber && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{notice.referenceNumber}</span>
                    </>
                  )}
                </div>

                {notice.pinned && (
                  <span className="inline-flex items-center gap-1 font-sans font-semibold text-sx-heritage">
                    <Pin className="w-3.5 h-3.5" />
                    <span>{t('common.pinned')}</span>
                  </span>
                )}
              </div>

              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-sx-ink leading-snug">
                {bi(notice.title)}
              </h2>

              <p className="text-sm sm:text-base text-sx-ink-muted leading-relaxed max-w-4xl">
                {bi(notice.body)}
              </p>

              {notice.attachmentUrl && (
                <div className="pt-2">
                  <a
                    href={notice.attachmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-sx-line-strong bg-sx-surface text-xs font-medium text-sx-accent hover:bg-sx-canvas transition-colors"
                  >
                    <span>{bi(notice.attachmentLabel) || t('common.openExternal')}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
