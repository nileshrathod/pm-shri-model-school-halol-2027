import React, { useMemo, useState } from 'react';
import { ExternalLink, Play, Search, Youtube } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchoolData } from '../contexts/SchoolDataContext';
import { PaginationBar } from '../components/PaginationBar';
import { formatDisplayDate, getYouTubeEmbedUrl } from '../lib/utils';

export const VideosPage: React.FC = () => {
  const { lang, t, bi } = useLanguage();
  const { data } = useSchoolData();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all');
  const [pageSize, setPageSize] = useState<number | 'all'>(6);
  const [currentPage, setCurrentPage] = useState(1);
  const [playingIds, setPlayingIds] = useState<Record<string, boolean>>({});

  const publishedVideos = useMemo(
    () => data.videos.filter((v) => v.published).sort((a, b) => b.publishedDate.localeCompare(a.publishedDate)),
    [data.videos]
  );

  const categories = useMemo(
    () => Array.from(new Set(publishedVideos.map((v) => v.category))).sort(),
    [publishedVideos]
  );

  const years = useMemo(
    () => Array.from(new Set(publishedVideos.map((v) => String(v.year)))).sort((a, b) => b.localeCompare(a)),
    [publishedVideos]
  );

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedVideos.filter((v) => {
      if (selectedCategory !== 'all' && v.category !== selectedCategory) return false;
      if (selectedYear !== 'all' && String(v.year) !== selectedYear) return false;
      if (!q) return true;
      const haystack = `${v.title.en} ${v.title.gu} ${v.description.en} ${v.description.gu} ${v.category} ${v.channelName} ${v.year}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [publishedVideos, selectedCategory, selectedYear, searchQuery]);

  const pagedVideos = useMemo(() => {
    if (pageSize === 'all') return filteredVideos;
    const start = (currentPage - 1) * pageSize;
    return filteredVideos.slice(start, start + pageSize);
  }, [filteredVideos, pageSize, currentPage]);

  const hasFilters = searchQuery.trim() !== '' || selectedCategory !== 'all' || selectedYear !== 'all';

  return (
    <div className="sx-container py-10 lg:py-14 space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-sx-line pb-6">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-sx-ink">
            {t('videos.title')}
          </h1>
          <p className="text-sm sm:text-base text-sx-ink-muted leading-relaxed">
            {t('videos.subtitle')}
          </p>
        </div>

        <a
          href={data.settings.youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-sx-accent text-sx-accent-contrast text-sm font-medium hover:bg-sx-accent-hover transition-colors whitespace-nowrap self-start md:self-auto"
        >
          <Youtube className="w-4 h-4" />
          <span>{t('videos.visitChannel')}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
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
            placeholder={t('videos.searchPlaceholder')}
            className="w-full h-10 pl-10 pr-3 rounded-md bg-sx-surface-elevated border border-sx-line text-sm text-sx-ink placeholder:text-sx-ink-subtle"
          />
        </div>

        <div className="md:col-span-3">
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
        </div>

        <div className="md:col-span-3 flex gap-2">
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

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedYear('all');
                setCurrentPage(1);
              }}
              className="h-10 px-3 rounded-md border border-sx-line bg-sx-surface text-xs font-medium text-sx-ink hover:bg-sx-canvas whitespace-nowrap"
            >
              {t('common.resetFilters')}
            </button>
          )}
        </div>
      </div>

      {/* Videos Grid */}
      {pagedVideos.length === 0 ? (
        <div className="p-10 text-center rounded-lg border border-sx-line bg-sx-surface-elevated text-sm text-sx-ink-muted">
          {t('common.noResults')}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {pagedVideos.map((vid) => {
            const embedUrl = getYouTubeEmbedUrl(vid.youtubeId, vid.videoType);
            const isPlaying = Boolean(playingIds[vid.id]);
            const localThumb =
              vid.videoType !== 'channel' && vid.youtubeId
                ? `/assets/school/${vid.youtubeId}.jpg`
                : '';

            return (
              <article
                key={vid.id}
                className="rounded-lg bg-sx-surface-elevated border border-sx-line overflow-hidden flex flex-col"
              >
                {embedUrl ? (
                  <div className="aspect-video w-full bg-black border-b border-sx-line relative">
                    {isPlaying ? (
                      <iframe
                        src={`${embedUrl}?autoplay=1&rel=0`}
                        title={bi(vid.title)}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPlayingIds((prev) => ({ ...prev, [vid.id]: true }))}
                        className="group relative w-full h-full block text-left focus-visible:outline-offset-[-2px]"
                        aria-label={`Play ${bi(vid.title)}`}
                      >
                        <img
                          src={localThumb || `https://i.ytimg.com/vi/${vid.youtubeId}/hqdefault.jpg`}
                          alt={bi(vid.title)}
                          className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-300"
                          loading="lazy"
                          onError={(e) => {
                            const img = e.currentTarget;
                            if (!img.dataset.fallback) {
                              img.dataset.fallback = '1';
                              img.src = `https://i.ytimg.com/vi/${vid.youtubeId}/hqdefault.jpg`;
                            }
                          }}
                        />
                        <div className="absolute inset-0 bg-black/25 group-hover:bg-black/35 transition-colors flex items-center justify-center">
                          <span className="w-14 h-14 rounded-full bg-sx-accent text-sx-accent-contrast shadow-lg flex items-center justify-center group-hover:scale-105 transition-transform">
                            <Play className="w-6 h-6 fill-current ml-0.5" />
                          </span>
                        </div>
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-black/70 text-[11px] font-mono text-white">
                          {vid.videoType === 'short' ? 'YouTube Short' : 'YouTube Video'}
                        </span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="aspect-video w-full bg-sx-surface border-b border-sx-line p-6 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-xs font-mono text-sx-ink-subtle">
                      <span>{vid.channelName}</span>
                      <span>{data.settings.youtubeHandle}</span>
                    </div>
                    <div className="space-y-3">
                      <Youtube className="w-8 h-8 text-sx-heritage" />
                      <p className="font-serif text-lg font-semibold text-sx-ink max-w-md leading-snug">
                        {bi(vid.title)}
                      </p>
                      <a
                        href={vid.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-sx-accent hover:underline"
                      >
                        <span>Watch on YouTube</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <div className="text-xs font-mono text-sx-ink-subtle tabular-nums">
                      {vid.category} · {vid.channelName} · {formatDisplayDate(vid.publishedDate, lang)}
                    </div>
                    <h2 className="font-serif text-lg font-semibold text-sx-ink leading-snug">
                      {bi(vid.title)}
                    </h2>
                    <p className="text-sm text-sx-ink-muted leading-relaxed">{bi(vid.description)}</p>
                  </div>

                  <div className="pt-2 border-t border-sx-line">
                    <a
                      href={vid.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-sx-accent hover:underline"
                    >
                      <Youtube className="w-4 h-4" />
                      <span>{t('common.openExternal')}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <PaginationBar
        totalItems={filteredVideos.length}
        unfilteredTotal={publishedVideos.length}
        pageSize={pageSize}
        currentPage={currentPage}
        pageSizeOptions={[6, 12, 24, 'all']}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
};
