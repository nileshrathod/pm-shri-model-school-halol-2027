import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Maximize2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSchoolData } from '../contexts/SchoolDataContext';
import { EditorialPlate } from '../components/EditorialPlate';
import { FullscreenImageViewer } from '../components/FullscreenImageViewer';
import { formatDisplayDate } from '../lib/utils';

export const AlbumDetailPage: React.FC = () => {
  const { albumId } = useParams<{ albumId: string }>();
  const { lang, t, bi } = useLanguage();
  const { data } = useSchoolData();
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const album = data.albums.find((a) => a.id === albumId && a.published);

  if (!album) {
    return (
      <div className="sx-container py-16 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold text-sx-ink">{t('notFound.title')}</h1>
        <Link to="/gallery" className="inline-flex items-center gap-2 text-sm font-medium text-sx-accent hover:underline">
          <ArrowLeft className="w-4 h-4" />
          <span>{t('nav.gallery')}</span>
        </Link>
      </div>
    );
  }

  const assets = data.mediaAssets.filter((m) => m.albumId === album.id && m.approved);

  return (
    <div className="sx-container py-10 lg:py-14 space-y-8">
      <div>
        <Link
          to="/gallery"
          className="inline-flex items-center gap-1.5 text-sm text-sx-ink-muted hover:text-sx-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('nav.gallery')}</span>
        </Link>
      </div>

      <header className="max-w-3xl space-y-3 border-b border-sx-line pb-6">
        <div className="text-xs font-mono text-sx-ink-subtle tabular-nums">
          {album.year} · {album.category} · {formatDisplayDate(album.eventDate, lang)} · {assets.length}{' '}
          {t('gallery.photosCount')}
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-sx-ink leading-tight">
          {bi(album.title)}
        </h1>
        <p className="text-sm sm:text-base text-sx-ink-muted leading-relaxed">
          {bi(album.description)}
        </p>
      </header>

      {assets.length === 0 ? (
        <div className="p-10 text-center rounded-lg border border-sx-line bg-sx-surface-elevated text-sm text-sx-ink-muted">
          {t('common.noResults')}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {assets.map((asset, idx) => (
            <figure
              key={asset.id}
              className="group rounded-lg bg-sx-surface-elevated border border-sx-line overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() => setViewerIndex(idx)}
                className="relative text-left w-full focus-visible:outline-offset-[-2px]"
                aria-label={`${t('gallery.openViewer')}: ${bi(asset.caption)}`}
              >
                <EditorialPlate
                  imageUrl={asset.url}
                  alt={bi(asset.caption)}
                  theme={asset.visualTheme || album.coverVisualTheme || 'campus'}
                  eyebrow={`Fig. ${idx + 1} · ${asset.dateTaken || album.year}`}
                  title={bi(album.title)}
                  aspectClass="aspect-[4/3]"
                  objectPositionClass="object-top"
                  className="border-0 border-b border-sx-line rounded-none"
                />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sx-canvas/90 border border-sx-line text-[11px] font-medium text-sx-ink opacity-90 group-hover:opacity-100">
                  <Maximize2 className="w-3 h-3" />
                  <span>{t('gallery.openViewer')}</span>
                </span>
              </button>
              <figcaption className="p-4 text-xs sm:text-sm text-sx-ink-muted leading-relaxed">
                {bi(asset.caption)}
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      <FullscreenImageViewer
        assets={assets}
        activeIndex={viewerIndex}
        albumTitle={bi(album.title)}
        onClose={() => setViewerIndex(null)}
        onChangeIndex={setViewerIndex}
      />
    </div>
  );
};
