import React, { useMemo, useState } from 'react';
import { Download, ExternalLink, FileText, Search } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchoolData } from '../contexts/SchoolDataContext';
import { formatDisplayDate } from '../lib/utils';
import type { FormCategory } from '../types/school';

const CATEGORIES: Array<FormCategory | 'all'> = [
  'all',
  'Scholarship',
  'Admission',
  'Competition',
  'Certificate',
  'Examination',
  'Sports',
  'Alumni',
  'General',
];

export const FormsPage: React.FC = () => {
  const { lang, t, bi } = useLanguage();
  const { data } = useSchoolData();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FormCategory | 'all'>('all');

  const forms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.forms
      .filter((f) => f.published)
      .filter((f) => selectedCategory === 'all' || f.category === selectedCategory)
      .filter((f) => {
        if (!q) return true;
        return `${f.title.en} ${f.title.gu} ${f.description.en} ${f.description.gu} ${f.category} ${f.fileType}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => b.updatedDate.localeCompare(a.updatedDate));
  }, [data.forms, selectedCategory, searchQuery]);

  return (
    <div className="sx-container py-10 lg:py-14 space-y-8">
      <header className="max-w-3xl space-y-2 border-b border-sx-line pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-sx-ink">
          {t('forms.title')}
        </h1>
        <p className="text-sm sm:text-base text-sx-ink-muted leading-relaxed">
          {t('forms.subtitle')}
        </p>
      </header>

      <div className="space-y-4">
        <div className="relative max-w-lg">
          <Search className="w-4 h-4 text-sx-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('forms.searchPlaceholder')}
            className="w-full h-10 pl-10 pr-3 rounded-md bg-sx-surface-elevated border border-sx-line text-sm text-sx-ink placeholder:text-sx-ink-subtle"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-lg bg-sx-surface border border-sx-line w-fit">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-sx-surface-elevated text-sx-accent border border-sx-line'
                  : 'text-sx-ink-muted hover:text-sx-ink'
              }`}
            >
              {cat === 'all' ? t('common.all') : cat}
            </button>
          ))}
        </div>
      </div>

      {forms.length === 0 ? (
        <div className="p-10 text-center rounded-lg border border-sx-line bg-sx-surface-elevated text-sm text-sx-ink-muted">
          {t('common.noResults')}
        </div>
      ) : (
        <div className="divide-y divide-sx-line rounded-lg border border-sx-line bg-sx-surface-elevated">
          {forms.map((form) => (
            <div
              key={form.id}
              className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-md bg-sx-accent-soft text-sx-accent flex items-center justify-center shrink-0 mt-0.5">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-mono text-sx-ink-subtle tabular-nums">
                    {form.category} · {form.fileType} · {form.academicYear} ·{' '}
                    {formatDisplayDate(form.updatedDate, lang)}
                  </div>
                  <h2 className="font-serif text-lg font-semibold text-sx-ink leading-snug">
                    {bi(form.title)}
                  </h2>
                  <p className="text-sm text-sx-ink-muted max-w-3xl leading-relaxed">
                    {bi(form.description)}
                  </p>
                </div>
              </div>

              <a
                href={form.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium hover:bg-sx-accent-hover transition-colors whitespace-nowrap self-start md:self-center shrink-0"
              >
                {form.fileType === 'External' ? (
                  <>
                    <span>{t('common.openExternal')}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>
                      {t('common.download')} ({form.fileType})
                    </span>
                  </>
                )}
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
