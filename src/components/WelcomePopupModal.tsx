import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X, FileText, ExternalLink, ArrowRight } from 'lucide-react';
import { useSchoolData } from '../contexts/SchoolDataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { EditorialPlate } from './EditorialPlate';
import type { WelcomePopupConfig } from '../types/school';

const SESSION_KEY = 'pmshri_halol_welcome_popup_seen';

interface WelcomePopupModalProps {
  previewConfig?: WelcomePopupConfig;
  isPreviewOpen?: boolean;
  onClosePreview?: () => void;
}

export const WelcomePopupModal: React.FC<WelcomePopupModalProps> = ({
  previewConfig,
  isPreviewOpen = false,
  onClosePreview,
}) => {
  const { data, loading } = useSchoolData();
  const { bi, t } = useLanguage();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const isPreview = Boolean(previewConfig);
  const config = previewConfig || data.settings.welcomePopup;

  useEffect(() => {
    if (isPreview) {
      setOpen(isPreviewOpen);
      return;
    }

    // Strictly wait for live settings before deciding whether to open
    if (loading) return;
    if (location.pathname.startsWith('/admin')) return;
    if (!config.enabled) return;

    try {
      const alreadySeen = sessionStorage.getItem(SESSION_KEY);
      if (alreadySeen === '1') return;
      sessionStorage.setItem(SESSION_KEY, '1');
      setOpen(true);
    } catch {
      setOpen(true);
    }
  }, [isPreview, isPreviewOpen, loading, location.pathname, config.enabled]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handleClose = () => {
    setOpen(false);
    if (onClosePreview) onClosePreview();
  };

  if (!open) return null;

  const title = bi(config.title);
  const message = bi(config.message);
  const ctaText = bi(config.ctaText);
  const docLabel = bi(config.documentLabel) || `${config.documentType} Document`;
  const ctaUrl = (config.ctaUrl || '').trim();
  const isExternalCta = /^https?:\/\//i.test(ctaUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-popup-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="relative w-full max-w-xl bg-sx-surface-elevated border border-sx-line rounded-lg shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <button
          type="button"
          onClick={handleClose}
          aria-label={t('nav.close')}
          className="absolute top-3 right-3 z-20 inline-flex items-center justify-center w-9 h-9 rounded-md bg-sx-surface-elevated/90 border border-sx-line text-sx-ink hover:bg-sx-surface transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {config.layoutMode === 'image' && (
          <EditorialPlate
            imageUrl={config.imageUrl}
            alt={title}
            theme="campus"
            eyebrow={`${data.settings.udiseCode} · ${bi(data.settings.shortName)}`}
            title={title}
            aspectClass="aspect-[16/8]"
            className="border-0 border-b border-sx-line rounded-none"
          />
        )}

        <div className="p-6 sm:p-7 overflow-y-auto space-y-4">
          {config.layoutMode === 'document' && (
            <div className="text-xs font-mono text-sx-heritage">
              {bi(data.settings.schoolName)} · {config.documentType} Notice
            </div>
          )}

          <h2 id="welcome-popup-title" className="font-serif text-2xl font-semibold text-sx-ink pr-8">
            {title}
          </h2>

          {message && <p className="text-sm sm:text-base text-sx-ink-muted leading-relaxed">{message}</p>}

          {config.documentUrl && (
            <a
              href={config.documentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-4 p-4 rounded-md bg-sx-surface border border-sx-line hover:border-sx-line-strong transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-md bg-sx-accent-soft text-sx-accent flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-sx-ink truncate">{docLabel}</div>
                  <div className="text-xs text-sx-ink-subtle font-mono">
                    {config.documentType} · {t('common.openExternal')}
                  </div>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-sx-ink-muted shrink-0" />
            </a>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-sx-line">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-sx-ink-muted hover:text-sx-ink transition-colors whitespace-nowrap"
            >
              {t('nav.close')}
            </button>

            {ctaText && ctaUrl && (
              isExternalCta ? (
                <a
                  href={ctaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleClose}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-sx-accent text-sx-accent-contrast hover:bg-sx-accent-hover transition-colors whitespace-nowrap"
                >
                  <span>{ctaText}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              ) : (
                <Link
                  to={ctaUrl}
                  onClick={handleClose}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-sx-accent text-sx-accent-contrast hover:bg-sx-accent-hover transition-colors whitespace-nowrap"
                >
                  <span>{ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
