import React, { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import type { MediaAsset } from '../types/school';
import { useLanguage } from '../contexts/LanguageContext';
import { EditorialPlate } from './EditorialPlate';

interface FullscreenImageViewerProps {
  assets: MediaAsset[];
  activeIndex: number | null;
  albumTitle: string;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export const FullscreenImageViewer: React.FC<FullscreenImageViewerProps> = ({
  assets,
  activeIndex,
  albumTitle,
  onClose,
  onChangeIndex,
}) => {
  const { bi, t } = useLanguage();

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + assets.length) % assets.length);
      }
      if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % assets.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, assets.length, onClose, onChangeIndex]);

  if (activeIndex === null || !assets[activeIndex]) return null;

  const current = assets[activeIndex];
  const caption = bi(current.caption);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/92 text-white flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={albumTitle}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/15">
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{albumTitle}</p>
          <p className="text-xs font-mono text-white/65 tabular-nums">
            {activeIndex + 1} / {assets.length}
            {current.dateTaken ? ` · ${current.dateTaken}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {current.downloadable && current.url && (
            <a
              href={current.url}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-white/25 text-xs font-medium hover:bg-white/10 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{t('common.download')}</span>
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={t('nav.close')}
            className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-white/25 hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Viewport Stage */}
      <div className="relative flex-1 flex items-center justify-center px-14 py-6 min-h-0">
        {assets.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex - 1 + assets.length) % assets.length)}
            aria-label={t('common.previous')}
            className="absolute left-3 sm:left-5 z-10 w-11 h-11 inline-flex items-center justify-center rounded-md bg-white/10 hover:bg-white/20 border border-white/15 transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <div className="max-w-5xl w-full max-h-full flex flex-col items-center justify-center">
          {current.url ? (
            <img
              src={current.url}
              alt={caption}
              referrerPolicy="no-referrer"
              className="max-h-[65vh] max-w-full object-contain rounded-md"
            />
          ) : (
            <div className="w-full max-w-2xl">
              <EditorialPlate
                alt={caption}
                theme={current.visualTheme || 'campus'}
                eyebrow={`Archive Plate ${activeIndex + 1} of ${assets.length}`}
                title={albumTitle}
                subtitle={caption}
                aspectClass="aspect-[16/10]"
                className="rounded-md"
              />
            </div>
          )}
          <p className="mt-4 text-sm text-white/85 text-center max-w-2xl leading-relaxed">
            {caption}
          </p>
        </div>

        {assets.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex + 1) % assets.length)}
            aria-label={t('common.next')}
            className="absolute right-3 sm:right-5 z-10 w-11 h-11 inline-flex items-center justify-center rounded-md bg-white/10 hover:bg-white/20 border border-white/15 transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Thumbnail Strip */}
      {assets.length > 1 && (
        <div className="px-5 py-3 border-t border-white/15 overflow-x-auto">
          <div className="flex items-center justify-center gap-2">
            {assets.map((asset, idx) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => onChangeIndex(idx)}
                className={`relative w-16 h-12 rounded overflow-hidden shrink-0 border-2 transition-all ${
                  idx === activeIndex ? 'border-white opacity-100' : 'border-transparent opacity-55 hover:opacity-85'
                }`}
                aria-label={`Item ${idx + 1}`}
              >
                {asset.url ? (
                  <img
                    src={asset.url}
                    alt={bi(asset.caption)}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-sx-surface text-sx-ink text-[10px] font-mono flex items-center justify-center">
                    #{idx + 1}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
