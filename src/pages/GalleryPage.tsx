import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchoolData } from '../contexts/SchoolDataContext';
import { EditorialPlate } from '../components/EditorialPlate';
import { PaginationBar } from '../components/PaginationBar';

export const GalleryPage: React.FC = () => {
  const { t, bi } = useLanguage();
  const { data } = useSchoolData();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [pageSize, setPageSize] = useState<number | 'all'>(6);
  const [currentPage, setCurrentPage] = useState(1);

  const publishedAlbums = useMemo(
    () => data.albums.filter((a) => a.published).sort((a, b) => b.eventDate.localeCompare(a.eventDate)),
    [data.albums]
  );

  const years = useMemo(
    () => Array.from(new Set(publishedAlbums.map((a) => String(a.year)))).sort((a, b) => b.localeCompare(a)),
    [publishedAlbums]
  );

  const categories = useMemo(
    () => Array.from(new Set(publishedAlbums.map((a) => a.category))).sort(),
    [publishedAlbums]
  );

  const filteredAlbums = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedAlbums.filter((album) => {
      if (selectedYear !== 'all' && String(album.year) !== selectedYear) return false;
      if (selectedCategory !== 'all' && album.category !== selectedCategory) return false;
      if (!q) return true;

      const captions = data.mediaAssets
        .filter((m) => m.albumId === album.id && m.approved)
        .map((m) => `${m.caption.en} ${m.caption.gu}`)
        .join(' ');

      const haystack = `${album.title.en} ${album.title.gu} ${album.description.en} ${album.description.gu} ${album.year} ${album.category} ${captions}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [publishedAlbums, selectedYear, selectedCategory, searchQuery, data.mediaAssets]);

  const pagedAlbums = useMemo(() => {
    if (pageSize === 'all') return filteredAlbums;
    const start = (currentPage - 1) * pageSize;
    return filteredAlbums.slice(start, start + pageSize);
  }, [filteredAlbums, pageSize, currentPage]);

  const hasActiveFilters = searchQuery.trim() !== '' || selectedYear !== 'all' || selectedCategory !== 'all';

  return (
    <div className="sx-container py-10 lg:py-14 space-y-8">
      <header className="max-w-3xl space-y-2 border-b border-sx-line pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-sx-ink">
          {t('gallery.title')}
        </h1>
        <p className="text-sm sm:text-base text-sx-ink-muted leading-relaxed">
          {t('gallery.subtitle')}
        </p>
      </header>

      {/* Search & Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-sx-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder={t('gallery.searchPlaceholder')}
            className="w-full h-10 pl-10 pr-3 rounded-md bg-sx-surface-elevated border border-sx-line text-sm text-sx-ink placeholder:text-sx-ink-subtle"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={selectedYear}
            onChange={(e) => {
              setSelectedYear(e.target.value);
              setCurrentPage(1);
            }}
            aria-label={t('gallery.allYears')}
            className="w-full h-10 px-3 rounded-md bg-sx-surface-elevated border border-sx-line text-sm text-sx-ink"
          >
            <option value="all">{t('gallery.allYears')}</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3 flex gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
            aria-label={t('gallery.allCategories')}
            className="w-full h-10 px-3 rounded-md bg-sx-surface-elevated border border-sx-line text-sm text-sx-ink"
          >
            <option value="all">{t('gallery.allCategories')}</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedYear('all');
                setSelectedCategory('all');
                setCurrentPage(1);
              }}
              className="h-10 px-3 rounded-md border border-sx-line bg-sx-surface text-xs font-medium text-sx-ink hover:bg-sx-canvas whitespace-nowrap"
            >
              {t('common.resetFilters')}
            </button>
          )}
        </div>
      </div>

      {/* Album Grid */}
      {pagedAlbums.length === 0 ? (
        <div className="p-10 text-center rounded-lg border border-sx-line bg-sx-surface-elevated text-sm text-sx-ink-muted">
          {t('common.noResults')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pagedAlbums.map((album) => {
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
                <div className="p-5 flex-1 flex flex-col justify-between space-y-2">
                  <div className="text-xs font-mono text-sx-ink-subtle tabular-nums">
                    {album.year} · {album.category} · {count} {t('gallery.photosCount')}
                  </div>
                  <h2 className="font-serif text-lg font-semibold text-sx-ink group-hover:text-sx-accent transition-colors leading-snug">
                    {bi(album.title)}
                  </h2>
                  <p className="text-sm text-sx-ink-muted line-clamp-2 leading-relaxed">
                    {bi(album.description)}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <PaginationBar
        totalItems={filteredAlbums.length}
        unfilteredTotal={publishedAlbums.length}
        pageSize={pageSize}
        currentPage={currentPage}
        pageSizeOptions={[6, 12, 24, 'all']}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
};
