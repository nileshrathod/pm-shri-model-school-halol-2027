import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface PaginationBarProps {
  totalItems: number;
  unfilteredTotal?: number;
  pageSize: number | 'all';
  currentPage: number;
  pageSizeOptions?: Array<number | 'all'>;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number | 'all') => void;
}

export const PaginationBar: React.FC<PaginationBarProps> = ({
  totalItems,
  unfilteredTotal,
  pageSize,
  currentPage,
  pageSizeOptions = [6, 12, 24, 'all'],
  onPageChange,
  onPageSizeChange,
}) => {
  const { t } = useLanguage();

  const effectiveSize = pageSize === 'all' ? Math.max(totalItems, 1) : pageSize;
  const totalPages = pageSize === 'all' ? 1 : Math.max(1, Math.ceil(totalItems / effectiveSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = totalItems === 0 ? 0 : (safePage - 1) * effectiveSize + 1;
  const endIndex = totalItems === 0 ? 0 : Math.min(totalItems, safePage * effectiveSize);

  const visiblePages: number[] = [];
  const startPage = Math.max(1, safePage - 2);
  const endPage = Math.min(totalPages, startPage + 4);
  for (let p = startPage; p <= endPage; p++) {
    visiblePages.push(p);
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 border-t border-sx-line text-sm">
      <div className="flex flex-wrap items-center gap-3 text-sx-ink-muted font-mono text-xs tabular-nums">
        <span>
          {t('common.showing')} {startIndex}–{endIndex} {t('common.of')} {totalItems}
          {typeof unfilteredTotal === 'number' && unfilteredTotal !== totalItems
            ? ` (${t('common.filteredFrom')} ${unfilteredTotal} ${t('common.total')})`
            : ''}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 text-xs text-sx-ink-muted">
          <span className="whitespace-nowrap">{t('common.rowsPerPage')}</span>
          <select
            value={String(pageSize)}
            onChange={(e) => {
              const val = e.target.value;
              onPageSizeChange(val === 'all' ? 'all' : Number(val));
              onPageChange(1);
            }}
            className="h-9 px-2.5 rounded-md bg-sx-surface-elevated border border-sx-line text-sx-ink text-xs font-mono"
          >
            {pageSizeOptions.map((opt) => (
              <option key={String(opt)} value={String(opt)}>
                {opt === 'all' ? t('common.all') : opt}
              </option>
            ))}
          </select>
        </label>

        {totalPages > 1 && (
          <nav className="inline-flex items-center gap-1" aria-label="Pagination">
            <button
              type="button"
              onClick={() => onPageChange(1)}
              disabled={safePage === 1}
              aria-label={t('common.first')}
              className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-sx-line bg-sx-surface-elevated text-sx-ink disabled:opacity-40 hover:bg-sx-surface transition-colors"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onPageChange(safePage - 1)}
              disabled={safePage === 1}
              aria-label={t('common.previous')}
              className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-sx-line bg-sx-surface-elevated text-sx-ink disabled:opacity-40 hover:bg-sx-surface transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {visiblePages.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p)}
                className={`h-9 min-w-[2.25rem] px-2.5 rounded-md text-xs font-mono tabular-nums transition-colors ${
                  p === safePage
                    ? 'bg-sx-accent text-sx-accent-contrast font-medium'
                    : 'border border-sx-line bg-sx-surface-elevated text-sx-ink hover:bg-sx-surface'
                }`}
              >
                {p}
              </button>
            ))}

            <button
              type="button"
              onClick={() => onPageChange(safePage + 1)}
              disabled={safePage === totalPages}
              aria-label={t('common.next')}
              className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-sx-line bg-sx-surface-elevated text-sx-ink disabled:opacity-40 hover:bg-sx-surface transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onPageChange(totalPages)}
              disabled={safePage === totalPages}
              aria-label={t('common.last')}
              className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-sx-line bg-sx-surface-elevated text-sx-ink disabled:opacity-40 hover:bg-sx-surface transition-colors"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
};
