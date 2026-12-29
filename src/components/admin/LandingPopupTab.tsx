import React, { useState } from 'react';
import { Check, Eye, Save, X } from 'lucide-react';
import { useSchoolData } from '../../contexts/SchoolDataContext';
import { WelcomePopupModal } from '../WelcomePopupModal';
import type { WelcomePopupConfig } from '../../types/school';

const QUICK_ROUTES = ['/notices', '/forms', '/events', '/calendar', '/results', '/gallery', '/contact'];

export const LandingPopupTab: React.FC = () => {
  const { data, updateWelcomePopup } = useSchoolData();
  const [draft, setDraft] = useState<WelcomePopupConfig>(data.settings.welcomePopup);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const galleryImageAssets = data.mediaAssets.filter((m) => m.url && m.url.trim().length > 0);

  const handleSave = () => {
    updateWelcomePopup(draft);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header Control Bar */}
      <div className="p-5 rounded-lg bg-sx-surface-elevated border border-sx-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-serif text-xl font-semibold text-sx-ink">
            Landing Page Welcome Modal Pop-Up
          </h2>
          <p className="text-xs text-sx-ink-muted">
            Status:{' '}
            <span className={draft.enabled ? 'font-semibold text-emerald-700 dark:text-emerald-400' : 'font-semibold text-sx-ink-subtle'}>
              {draft.enabled ? 'Enabled on Home Page' : 'Disabled'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDraft((p) => ({ ...p, enabled: !p.enabled }))}
            className={`px-3.5 py-2 rounded-md text-xs font-medium border transition-colors ${
              draft.enabled
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-sx-surface text-sx-ink border-sx-line-strong'
            }`}
          >
            {draft.enabled ? 'Disable Popup' : 'Enable Popup'}
          </button>

          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-sx-line-strong bg-sx-surface text-xs font-medium text-sx-ink hover:bg-sx-canvas transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span>Preview Popup</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium hover:bg-sx-accent-hover transition-colors"
          >
            {savedNotice ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{savedNotice ? 'Saved Popup Settings' : 'Save Popup Settings'}</span>
          </button>
        </div>
      </div>

      {/* Layout Mode Selector */}
      <div className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-4">
        <h3 className="font-serif text-lg font-semibold text-sx-ink">Layout Mode</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
          <button
            type="button"
            onClick={() => setDraft((p) => ({ ...p, layoutMode: 'image' }))}
            className={`p-4 rounded-md border text-left transition-colors ${
              draft.layoutMode === 'image'
                ? 'border-sx-accent bg-sx-accent-soft'
                : 'border-sx-line bg-sx-canvas hover:border-sx-line-strong'
            }`}
          >
            <div className="text-sm font-semibold text-sx-ink">Image Banner (Default)</div>
            <div className="text-xs text-sx-ink-muted mt-1">
              Top editorial banner plate or photo with heading, message, and optional CTA.
            </div>
          </button>

          <button
            type="button"
            onClick={() => setDraft((p) => ({ ...p, layoutMode: 'document' }))}
            className={`p-4 rounded-md border text-left transition-colors ${
              draft.layoutMode === 'document'
                ? 'border-sx-accent bg-sx-accent-soft'
                : 'border-sx-line bg-sx-canvas hover:border-sx-line-strong'
            }`}
          >
            <div className="text-sm font-semibold text-sx-ink">Document Notice (PDF / Word)</div>
            <div className="text-xs text-sx-ink-muted mt-1">
              Focused notice modal emphasizing a circular or downloadable PDF / Word attachment.
            </div>
          </button>
        </div>
      </div>

      {/* Bilingual Heading & Message */}
      <div className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-4">
        <h3 className="font-serif text-lg font-semibold text-sx-ink">Bilingual Content</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-sx-ink">Heading (English)</span>
            <input
              type="text"
              value={draft.title.en}
              onChange={(e) => setDraft((p) => ({ ...p, title: { ...p.title, en: e.target.value } }))}
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-sx-ink">Heading (Gujarati)</span>
            <input
              type="text"
              value={draft.title.gu}
              onChange={(e) => setDraft((p) => ({ ...p, title: { ...p.title, gu: e.target.value } }))}
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-sx-ink">Message (English)</span>
            <textarea
              rows={3}
              value={draft.message.en}
              onChange={(e) => setDraft((p) => ({ ...p, message: { ...p.message, en: e.target.value } }))}
              className="w-full p-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-sx-ink">Message (Gujarati)</span>
            <textarea
              rows={3}
              value={draft.message.gu}
              onChange={(e) => setDraft((p) => ({ ...p, message: { ...p.message, gu: e.target.value } }))}
              className="w-full p-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
        </div>
      </div>

      {/* Banner Image & Attached Document */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-4">
          <h3 className="font-serif text-lg font-semibold text-sx-ink">Banner Image Configuration</h3>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-sx-ink">Image URL / Static Asset Path</span>
            <div className="flex gap-2">
              <input
                type="text"
                value={draft.imageUrl}
                onChange={(e) => setDraft((p) => ({ ...p, imageUrl: e.target.value }))}
                placeholder="/assets/banner.jpg or https://..."
                className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono text-sx-ink"
              />
              {draft.imageUrl && (
                <button
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, imageUrl: '' }))}
                  className="h-10 px-3 rounded-md border border-sx-line bg-sx-surface text-xs text-sx-ink"
                  aria-label="Clear banner image"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </label>

          {galleryImageAssets.length > 0 && (
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-sx-ink">Pick from Existing Gallery Photos</span>
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) setDraft((p) => ({ ...p, imageUrl: e.target.value }));
                }}
                className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs text-sx-ink"
              >
                <option value="">Select gallery photo...</option>
                {galleryImageAssets.map((a) => (
                  <option key={a.id} value={a.url}>
                    {a.caption.en}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-4">
          <h3 className="font-serif text-lg font-semibold text-sx-ink">
            Attached Document (PDF / Word)
          </h3>

          <div className="grid grid-cols-3 gap-2">
            <label className="col-span-2 block space-y-1.5">
              <span className="text-xs font-medium text-sx-ink">Document URL / Path</span>
              <input
                type="text"
                value={draft.documentUrl}
                onChange={(e) => setDraft((p) => ({ ...p, documentUrl: e.target.value }))}
                placeholder="https://... or /assets/forms/..."
                className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono text-sx-ink"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-sx-ink">Type</span>
              <select
                value={draft.documentType}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    documentType: e.target.value as WelcomePopupConfig['documentType'],
                  }))
                }
                className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs text-sx-ink"
              >
                <option value="PDF">PDF</option>
                <option value="Word">Word</option>
                <option value="Other">Other</option>
              </select>
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-sx-ink">Pick from School Forms & Resources</span>
            <select
              value=""
              onChange={(e) => {
                const chosen = data.forms.find((f) => f.id === e.target.value);
                if (chosen) {
                  setDraft((p) => ({
                    ...p,
                    documentUrl: chosen.fileUrl,
                    documentType: chosen.fileType === 'Word' ? 'Word' : chosen.fileType === 'PDF' ? 'PDF' : 'Other',
                    documentLabel: chosen.title,
                  }));
                }
              }}
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs text-sx-ink"
            >
              <option value="">Choose an existing form...</option>
              {data.forms.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.title.en} ({f.fileType})
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-sx-ink">Document Label (EN)</span>
              <input
                type="text"
                value={draft.documentLabel.en}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, documentLabel: { ...p.documentLabel, en: e.target.value } }))
                }
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs text-sx-ink"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-sx-ink">Document Label (GU)</span>
              <input
                type="text"
                value={draft.documentLabel.gu}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, documentLabel: { ...p.documentLabel, gu: e.target.value } }))
                }
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs text-sx-ink"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Action Button & Link */}
      <div className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-4">
        <h3 className="font-serif text-lg font-semibold text-sx-ink">Action Button & Destination</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-sx-ink">Button Text (EN)</span>
            <input
              type="text"
              value={draft.ctaText.en}
              onChange={(e) => setDraft((p) => ({ ...p, ctaText: { ...p.ctaText, en: e.target.value } }))}
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-sx-ink">Button Text (GU)</span>
            <input
              type="text"
              value={draft.ctaText.gu}
              onChange={(e) => setDraft((p) => ({ ...p, ctaText: { ...p.ctaText, gu: e.target.value } }))}
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-sx-ink">Destination Route / URL</span>
            <input
              type="text"
              value={draft.ctaUrl}
              onChange={(e) => setDraft((p) => ({ ...p, ctaUrl: e.target.value }))}
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono text-sx-ink"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_ROUTES.map((route) => (
            <button
              key={route}
              type="button"
              onClick={() => setDraft((p) => ({ ...p, ctaUrl: route }))}
              className="px-2.5 py-1 rounded border border-sx-line bg-sx-surface text-xs font-mono text-sx-ink-muted hover:text-sx-ink"
            >
              {route}
            </button>
          ))}
        </div>
      </div>

      <WelcomePopupModal
        previewConfig={draft}
        isPreviewOpen={previewOpen}
        onClosePreview={() => setPreviewOpen(false)}
      />
    </div>
  );
};
