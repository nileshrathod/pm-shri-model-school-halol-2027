import React, { useMemo, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchoolData } from '../contexts/SchoolDataContext';
import type { BoardGrade, BoardStream } from '../types/school';

export const ResultsPage: React.FC = () => {
  const { t, bi } = useLanguage();
  const { data } = useSchoolData();

  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedGrade, setSelectedGrade] = useState<BoardGrade | 'all'>('all');
  const [selectedStream, setSelectedStream] = useState<BoardStream | 'all'>('all');

  const years = useMemo(
    () => Array.from(new Set(data.boardResults.map((r) => r.academicYear))).sort((a, b) => b.localeCompare(a)),
    [data.boardResults]
  );

  const filtered = useMemo(() => {
    return data.boardResults.filter((r) => {
      if (selectedYear !== 'all' && r.academicYear !== selectedYear) return false;
      if (selectedGrade !== 'all' && r.grade !== selectedGrade) return false;
      if (selectedStream !== 'all' && r.stream !== selectedStream) return false;
      return true;
    });
  }, [data.boardResults, selectedYear, selectedGrade, selectedStream]);

  const verifiedRows = filtered.filter((r) => r.verified && r.passPercentage !== null);
  const avgPass =
    verifiedRows.length > 0
      ? (
          verifiedRows.reduce((sum, r) => sum + (r.passPercentage || 0), 0) / verifiedRows.length
        ).toFixed(1)
      : null;
  const totalDistinctions = verifiedRows.reduce((sum, r) => sum + (r.distinctionCount || 0), 0);
  const totalFirstClass = verifiedRows.reduce((sum, r) => sum + (r.firstClassCount || 0), 0);

  return (
    <div className="sx-container py-10 lg:py-14 space-y-8">
      <header className="max-w-3xl space-y-2 border-b border-sx-line pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-sx-ink">
          {t('results.title')}
        </h1>
        <p className="text-sm sm:text-base text-sx-ink-muted leading-relaxed">
          {t('results.subtitle')}
        </p>
      </header>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl">
        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
          aria-label={t('results.allYears')}
          className="h-10 px-3 rounded-md bg-sx-surface-elevated border border-sx-line text-sm text-sx-ink"
        >
          <option value="all">{t('results.allYears')}</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>

        <select
          value={selectedGrade}
          onChange={(e) => setSelectedGrade(e.target.value as BoardGrade | 'all')}
          aria-label={t('results.allGrades')}
          className="h-10 px-3 rounded-md bg-sx-surface-elevated border border-sx-line text-sm text-sx-ink"
        >
          <option value="all">{t('results.allGrades')}</option>
          <option value="Class 10">Class 10 (SSC)</option>
          <option value="Class 12">Class 12 (HSC)</option>
        </select>

        <select
          value={selectedStream}
          onChange={(e) => setSelectedStream(e.target.value as BoardStream | 'all')}
          aria-label={t('results.allStreams')}
          className="h-10 px-3 rounded-md bg-sx-surface-elevated border border-sx-line text-sm text-sx-ink"
        >
          <option value="all">{t('results.allStreams')}</option>
          <option value="General">General</option>
          <option value="Science">Science</option>
          <option value="Commerce">Commerce</option>
          <option value="Arts">Arts</option>
        </select>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-5 rounded-lg bg-sx-surface-elevated border border-sx-line">
          <div className="text-xs text-sx-ink-subtle">{t('results.passPercent')}</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-sx-ink tabular-nums">
            {avgPass !== null ? `${avgPass}%` : '—'}
          </div>
          <div className="mt-1 text-xs text-sx-ink-subtle">
            {verifiedRows.length > 0 ? t('common.verified') : t('common.pendingVerification')}
          </div>
        </div>

        <div className="p-5 rounded-lg bg-sx-surface-elevated border border-sx-line">
          <div className="text-xs text-sx-ink-subtle">{t('results.distinction')}</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-sx-ink tabular-nums">
            {verifiedRows.length > 0 ? totalDistinctions : '—'}
          </div>
          <div className="mt-1 text-xs text-sx-ink-subtle">
            {verifiedRows.length > 0 ? t('common.verified') : t('common.pendingVerification')}
          </div>
        </div>

        <div className="p-5 rounded-lg bg-sx-surface-elevated border border-sx-line">
          <div className="text-xs text-sx-ink-subtle">{t('results.firstClass')}</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-sx-ink tabular-nums">
            {verifiedRows.length > 0 ? totalFirstClass : '—'}
          </div>
          <div className="mt-1 text-xs text-sx-ink-subtle">
            {verifiedRows.length > 0 ? t('common.verified') : t('common.pendingVerification')}
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="rounded-lg border border-sx-line bg-sx-surface-elevated overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-sx-line bg-sx-surface text-xs text-sx-ink-subtle">
              <th className="py-3 px-4 font-semibold">Year</th>
              <th className="py-3 px-4 font-semibold">Standard & Stream</th>
              <th className="py-3 px-4 font-semibold text-right">{t('results.appeared')}</th>
              <th className="py-3 px-4 font-semibold text-right">{t('results.passed')}</th>
              <th className="py-3 px-4 font-semibold text-right">{t('results.passPercent')}</th>
              <th className="py-3 px-4 font-semibold text-right">{t('results.distinction')}</th>
              <th className="py-3 px-4 font-semibold text-right">{t('results.firstClass')}</th>
              <th className="py-3 px-4 font-semibold">{t('common.status')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sx-line">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-sx-ink-muted">
                  {t('common.noResults')}
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.id} className="align-top">
                  <td className="py-4 px-4 font-mono tabular-nums text-sx-ink">{row.academicYear}</td>
                  <td className="py-4 px-4">
                    <div className="font-medium text-sx-ink">
                      {row.grade} · {row.stream}
                    </div>
                    {bi(row.notes) && (
                      <div className="mt-1 text-xs text-sx-ink-muted max-w-md leading-relaxed">
                        {bi(row.notes)}
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-4 font-mono tabular-nums text-right text-sx-ink">
                    {row.appearedCount ?? '—'}
                  </td>
                  <td className="py-4 px-4 font-mono tabular-nums text-right text-sx-ink">
                    {row.passedCount ?? '—'}
                  </td>
                  <td className="py-4 px-4 font-mono tabular-nums text-right font-semibold text-sx-accent">
                    {row.passPercentage !== null ? `${row.passPercentage}%` : '—'}
                  </td>
                  <td className="py-4 px-4 font-mono tabular-nums text-right text-sx-ink">
                    {row.distinctionCount ?? '—'}
                  </td>
                  <td className="py-4 px-4 font-mono tabular-nums text-right text-sx-ink">
                    {row.firstClassCount ?? '—'}
                  </td>
                  <td className="py-4 px-4 text-xs font-medium">
                    <span className={row.verified ? 'text-emerald-700 dark:text-emerald-400' : 'text-sx-heritage'}>
                      {row.verified ? t('common.verified') : t('common.pendingVerification')}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
