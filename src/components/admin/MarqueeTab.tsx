import React, { useState } from 'react';
import { Check, Minus, Plus, Save } from 'lucide-react';
import { useSchoolData } from '../../contexts/SchoolDataContext';
import { AnnouncementTicker } from '../AnnouncementTicker';
import { sanitizeHexColor } from '../../lib/utils';
import type { AnnouncementTickerConfig } from '../../types/school';

const COLOR_PRESETS = [
  { name: 'Royal Navy & Ivory', bg: '#18345e', text: '#faf8f4' },
  { name: 'Heritage Maroon & Cream', bg: '#731d2c', text: '#fbf8f5' },
  { name: 'Emerald & Warm White', bg: '#145338', text: '#f8f9f5' },
  { name: 'Deep Indigo & Gold', bg: '#273770', text: '#f8e6b8' },
  { name: 'Charcoal & Crisp White', bg: '#16191f', text: '#ffffff' },
  { name: 'Warm Gold & Dark Ink', bg: '#e2b866', text: '#141c2b' },
  { name: 'Saffron Heritage & White', bg: '#b5531a', text: '#ffffff' },
  { name: 'Teal Botanical & Ivory', bg: '#0f5c63', text: '#f7f9f8' },
];

const BG_SWATCHES = [
  '#18345e', '#731d2c', '#145338', '#273770', '#134a8e', '#0f5c63',
  '#55286f', '#16191f', '#445724', '#822243', '#b5531a', '#e2b866',
];

const TEXT_SWATCHES = [
  '#ffffff', '#faf8f4', '#f8e6b8', '#fde68a', '#141c2b', '#1d1b18', '#0f172a', '#221619',
];

const PAGE_SHORTCUTS = [
  { label: 'Forms', path: '/forms' },
  { label: 'Notices', path: '/notices' },
  { label: 'Events', path: '/events' },
  { label: 'Results', path: '/results' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Contact', path: '/contact' },
];

export const MarqueeTab: React.FC = () => {
  const { data, updateMarquee } = useSchoolData();
  const [draft, setDraft] = useState<AnnouncementTickerConfig>(data.settings.announcementTicker);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    const cleaned: AnnouncementTickerConfig = {
      ...draft,
      bgColor: sanitizeHexColor(draft.bgColor, '#18345e'),
      textColor: sanitizeHexColor(draft.textColor, '#faf8f4'),
      fontSizePx: Math.min(24, Math.max(12, Number(draft.fontSizePx) || 14)),
    };
    updateMarquee(cleaned);
    setDraft(cleaned);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Top Status & Save Bar */}
      <div className="p-5 rounded-lg bg-sx-surface-elevated border border-sx-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-serif text-xl font-semibold text-sx-ink">
            Header Scrolling Marquee Bar
          </h2>
          <p className="text-xs text-sx-ink-muted">
            Status:{' '}
            <span className={draft.enabled ? 'font-semibold text-emerald-700 dark:text-emerald-400' : 'font-semibold text-sx-ink-subtle'}>
              {draft.enabled ? 'Enabled on Home Page' : 'Disabled'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setDraft((prev) => ({ ...prev, enabled: !prev.enabled }))}
            className={`px-4 py-2 rounded-md text-xs font-medium border transition-colors ${
              draft.enabled
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-sx-surface text-sx-ink border-sx-line-strong'
            }`}
          >
            {draft.enabled ? 'Disable Marquee Bar' : 'Enable Marquee Bar'}
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium hover:bg-sx-accent-hover transition-colors"
          >
            {savedNotice ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{savedNotice ? 'Saved Marquee Bar' : 'Save Marquee Bar'}</span>
          </button>
        </div>
      </div>

      {/* Live Preview */}
      <div className="rounded-lg border border-sx-line overflow-hidden bg-sx-surface">
        <div className="px-4 py-2 border-b border-sx-line text-xs font-mono text-sx-ink-subtle">
          Live Marquee Preview (hover to pause)
        </div>
        {draft.enabled ? (
          <AnnouncementTicker overrideConfig={draft} previewMode />
        ) : (
          <div className="p-4 text-xs text-sx-ink-subtle text-center">
            Marquee bar is currently disabled. Toggle Enable above to preview.
          </div>
        )}
      </div>

      {/* Bilingual Single-Line Text Inputs */}
      <div className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-4">
        <h3 className="font-serif text-lg font-semibold text-sx-ink">Announcement Text</h3>
        <div className="grid grid-cols-1 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-sx-ink">English Single-Line Text</span>
            <input
              type="text"
              value={draft.text.en}
              onChange={(e) => setDraft((p) => ({ ...p, text: { ...p.text, en: e.target.value } }))}
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-sx-ink">Gujarati (ગુજરાતી) Single-Line Text</span>
            <input
              type="text"
              value={draft.text.gu}
              onChange={(e) => setDraft((p) => ({ ...p, text: { ...p.text, gu: e.target.value } }))}
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
        </div>
      </div>

      {/* 8 High-Contrast Presets + Custom Colors */}
      <div className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-6">
        <div className="space-y-3">
          <h3 className="font-serif text-lg font-semibold text-sx-ink">
            High-Contrast Color Presets
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {COLOR_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() =>
                  setDraft((p) => ({ ...p, bgColor: preset.bg, textColor: preset.text }))
                }
                className="p-2.5 rounded-md border border-sx-line text-left hover:border-sx-line-strong transition-colors"
                style={{ backgroundColor: preset.bg, color: preset.text }}
              >
                <div className="text-xs font-semibold truncate">{preset.name}</div>
                <div className="text-[10px] font-mono opacity-80 mt-0.5">
                  {preset.bg} / {preset.text}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-sx-line">
          {/* Background Color */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-sx-ink block">
              Background Color (12 Swatches + Picker)
            </label>
            <div className="flex flex-wrap gap-2">
              {BG_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, bgColor: hex }))}
                  aria-label={`Background ${hex}`}
                  className={`w-7 h-7 rounded border ${
                    draft.bgColor.toLowerCase() === hex ? 'ring-2 ring-sx-accent border-white' : 'border-sx-line-strong'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={sanitizeHexColor(draft.bgColor, '#18345e')}
                onChange={(e) => setDraft((p) => ({ ...p, bgColor: e.target.value }))}
                className="h-9 w-12 rounded border border-sx-line bg-transparent cursor-pointer"
              />
              <input
                type="text"
                value={draft.bgColor}
                onChange={(e) => setDraft((p) => ({ ...p, bgColor: e.target.value }))}
                className="h-9 px-3 rounded-md bg-sx-canvas border border-sx-line font-mono text-xs text-sx-ink w-32"
              />
            </div>
          </div>

          {/* Font Color */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-sx-ink block">
              Font Color (8 Swatches + Picker)
            </label>
            <div className="flex flex-wrap gap-2">
              {TEXT_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, textColor: hex }))}
                  aria-label={`Text ${hex}`}
                  className={`w-7 h-7 rounded border ${
                    draft.textColor.toLowerCase() === hex ? 'ring-2 ring-sx-accent border-sx-accent' : 'border-sx-line-strong'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={sanitizeHexColor(draft.textColor, '#faf8f4')}
                onChange={(e) => setDraft((p) => ({ ...p, textColor: e.target.value }))}
                className="h-9 w-12 rounded border border-sx-line bg-transparent cursor-pointer"
              />
              <input
                type="text"
                value={draft.textColor}
                onChange={(e) => setDraft((p) => ({ ...p, textColor: e.target.value }))}
                className="h-9 px-3 rounded-md bg-sx-canvas border border-sx-line font-mono text-xs text-sx-ink w-32"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Typography Size, Scroll Speed & Click Link */}
      <div className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-line grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <span className="text-xs font-semibold text-sx-ink block">Font Size (12px – 24px)</span>
          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDraft((p) => ({ ...p, fontSizePx: Math.max(12, p.fontSizePx - 1) }))}
              className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-sx-line bg-sx-surface text-sx-ink"
              aria-label="Decrease font size"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="font-mono text-sm tabular-nums w-12 text-center text-sx-ink">
              {draft.fontSizePx}px
            </span>
            <button
              type="button"
              onClick={() => setDraft((p) => ({ ...p, fontSizePx: Math.min(24, p.fontSizePx + 1) }))}
              className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-sx-line bg-sx-surface text-sx-ink"
              aria-label="Increase font size"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold text-sx-ink block">Scroll Speed</span>
          <div className="inline-flex items-center gap-1 p-1 rounded-md bg-sx-surface border border-sx-line">
            {(['fast', 'normal', 'slow'] as const).map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => setDraft((p) => ({ ...p, speed }))}
                className={`px-3 py-1.5 rounded text-xs font-medium capitalize transition-colors ${
                  draft.speed === speed
                    ? 'bg-sx-surface-elevated text-sx-accent border border-sx-line'
                    : 'text-sx-ink-muted hover:text-sx-ink'
                }`}
              >
                {speed}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-sx-ink block">Optional Click Link</label>
          <input
            type="text"
            value={draft.linkUrl}
            onChange={(e) => setDraft((p) => ({ ...p, linkUrl: e.target.value }))}
            placeholder="/notices or https://..."
            className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono text-sx-ink"
          />
          <div className="flex flex-wrap gap-1.5 pt-1">
            {PAGE_SHORTCUTS.map((sc) => (
              <button
                key={sc.path}
                type="button"
                onClick={() => setDraft((p) => ({ ...p, linkUrl: sc.path }))}
                className="px-2 py-1 rounded border border-sx-line bg-sx-surface text-[11px] text-sx-ink-muted hover:text-sx-ink"
              >
                {sc.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
