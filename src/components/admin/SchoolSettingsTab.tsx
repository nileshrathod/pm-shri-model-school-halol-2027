import React, { useState } from 'react';
import { ArrowRight, Check, Save } from 'lucide-react';
import { useSchoolData } from '../../contexts/SchoolDataContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { PALETTES, type PaletteId } from '../../lib/palettes';

interface SchoolSettingsTabProps {
  onJumpToTab: (tab: 'marquee' | 'popup') => void;
}

export const SchoolSettingsTab: React.FC<SchoolSettingsTabProps> = ({ onJumpToTab }) => {
  const { data, updateSettings } = useSchoolData();
  const { applyPalette } = useTheme();
  const { bi } = useLanguage();
  const { settings } = data;

  const [palette, setPalette] = useState<PaletteId>(settings.palette);
  const [phone, setPhone] = useState(settings.phone);
  const [email, setEmail] = useState(settings.email);
  const [officeHoursEn, setOfficeHoursEn] = useState(settings.officeHours.en);
  const [officeHoursGu, setOfficeHoursGu] = useState(settings.officeHours.gu);
  const [googleMapsUrl, setGoogleMapsUrl] = useState(settings.googleMapsUrl);
  const [latitude, setLatitude] = useState(settings.latitude);
  const [longitude, setLongitude] = useState(settings.longitude);
  const [leadApproved, setLeadApproved] = useState(settings.leadershipMessage.approved);
  const [leadNameEn, setLeadNameEn] = useState(settings.leadershipMessage.authorName.en);
  const [leadNameGu, setLeadNameGu] = useState(settings.leadershipMessage.authorName.gu);
  const [leadRoleEn, setLeadRoleEn] = useState(settings.leadershipMessage.authorRole.en);
  const [leadRoleGu, setLeadRoleGu] = useState(settings.leadershipMessage.authorRole.gu);
  const [leadQuoteEn, setLeadQuoteEn] = useState(settings.leadershipMessage.quote.en);
  const [leadQuoteGu, setLeadQuoteGu] = useState(settings.leadershipMessage.quote.gu);
  const [leadBodyEn, setLeadBodyEn] = useState(settings.leadershipMessage.body.en);
  const [leadBodyGu, setLeadBodyGu] = useState(settings.leadershipMessage.body.gu);
  const [saved, setSaved] = useState(false);

  const handleSelectPalette = (id: PaletteId) => {
    setPalette(id);
    applyPalette(id); // Instant live preview across entire website
  };

  const handleSave = async () => {
    await updateSettings({
      palette,
      phone: phone.trim(),
      email: email.trim(),
      officeHours: { en: officeHoursEn.trim(), gu: officeHoursGu.trim() },
      googleMapsUrl: googleMapsUrl.trim(),
      latitude: latitude.trim(),
      longitude: longitude.trim(),
      leadershipMessage: {
        approved: leadApproved,
        authorName: { en: leadNameEn.trim(), gu: leadNameGu.trim() },
        authorRole: { en: leadRoleEn.trim(), gu: leadRoleGu.trim() },
        quote: { en: leadQuoteEn.trim(), gu: leadQuoteGu.trim() },
        body: { en: leadBodyEn.trim(), gu: leadBodyGu.trim() },
      },
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Top Save Header */}
      <div className="p-5 rounded-lg bg-sx-surface-elevated border border-sx-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-semibold text-sx-ink">
            School Settings & Visual Identity
          </h2>
          <p className="text-xs text-sx-ink-muted mt-0.5">
            Select any of the 12 editorial palettes for live preview, and save official office metadata.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium hover:bg-sx-accent-hover transition-colors whitespace-nowrap"
        >
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          <span>{saved ? 'Settings Saved' : 'Save School Settings'}</span>
        </button>
      </div>

      {/* Quick Shortcut Cards to Dedicated Marquee & Popup Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => onJumpToTab('marquee')}
          className="p-4 rounded-lg bg-sx-surface border border-sx-line hover:border-sx-line-strong text-left flex items-center justify-between gap-4 transition-colors"
        >
          <div>
            <div className="text-sm font-semibold text-sx-ink">Header Scrolling Marquee Bar</div>
            <div className="text-xs text-sx-ink-muted mt-0.5">
              Currently {settings.announcementTicker.enabled ? 'Enabled' : 'Disabled'} · Edit text, colors & speed
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-sx-accent shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onJumpToTab('popup')}
          className="p-4 rounded-lg bg-sx-surface border border-sx-line hover:border-sx-line-strong text-left flex items-center justify-between gap-4 transition-colors"
        >
          <div>
            <div className="text-sm font-semibold text-sx-ink">Landing Page Welcome Popup</div>
            <div className="text-xs text-sx-ink-muted mt-0.5">
              Currently {settings.welcomePopup.enabled ? 'Enabled' : 'Disabled'} · Configure banner or PDF notice
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-sx-accent shrink-0" />
        </button>
      </div>

      {/* 12 Website Color Palettes Picker */}
      <div className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-4">
        <div>
          <h3 className="font-serif text-lg font-semibold text-sx-ink">
            12 Built-in Academic Color Palettes (Light & Dark)
          </h3>
          <p className="text-xs text-sx-ink-muted mt-0.5">
            Click any palette to preview immediately across the site, then click Save School Settings to apply globally.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {PALETTES.map((p) => {
            const active = palette === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPalette(p.id)}
                className={`p-4 rounded-lg border text-left transition-all ${
                  active
                    ? 'border-sx-accent bg-sx-accent-soft ring-1 ring-sx-accent'
                    : 'border-sx-line bg-sx-canvas hover:border-sx-line-strong'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-sx-ink">{bi(p.name)}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    <span
                      className="w-4 h-4 rounded-xs border border-black/15"
                      style={{ backgroundColor: p.swatches.canvas }}
                    />
                    <span
                      className="w-4 h-4 rounded-xs border border-black/15"
                      style={{ backgroundColor: p.swatches.accent }}
                    />
                    <span
                      className="w-4 h-4 rounded-xs border border-black/15"
                      style={{ backgroundColor: p.swatches.heritage }}
                    />
                    <span
                      className="w-4 h-4 rounded-xs border border-black/15"
                      style={{ backgroundColor: p.swatches.darkCanvas }}
                    />
                  </div>
                </div>
                <p className="mt-1.5 text-xs text-sx-ink-muted leading-snug">{bi(p.description)}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Office Contact & Coordinates */}
      <div className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-4">
        <h3 className="font-serif text-lg font-semibold text-sx-ink">
          Official Contact, Hours & Campus Map Coordinates
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-sx-ink">Official Office Phone</span>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Leave blank if pending confirmation"
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-sx-ink">Official School Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Leave blank if pending confirmation"
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-sx-ink">Office Hours (English)</span>
            <input
              type="text"
              value={officeHoursEn}
              onChange={(e) => setOfficeHoursEn(e.target.value)}
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-sx-ink">Office Hours (Gujarati)</span>
            <input
              type="text"
              value={officeHoursGu}
              onChange={(e) => setOfficeHoursGu(e.target.value)}
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
          <label className="md:col-span-2 block space-y-1.5">
            <span className="text-xs font-medium text-sx-ink">Exact Google Maps URL</span>
            <input
              type="url"
              value={googleMapsUrl}
              onChange={(e) => setGoogleMapsUrl(e.target.value)}
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono text-sx-ink"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-sx-ink">Latitude</span>
            <input
              type="text"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm font-mono text-sx-ink"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-sx-ink">Longitude</span>
            <input
              type="text"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm font-mono text-sx-ink"
            />
          </label>
        </div>
      </div>

      {/* Leadership Message */}
      <div className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-serif text-lg font-semibold text-sx-ink">
            Principal / Management Leadership Message
          </h3>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-sx-ink cursor-pointer">
            <input
              type="checkbox"
              checked={leadApproved}
              onChange={(e) => setLeadApproved(e.target.checked)}
              className="w-4 h-4 accent-sx-accent"
            />
            <span>Mark as Officially Approved by School Office</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-sx-ink">Author Name (EN)</span>
            <input
              type="text"
              value={leadNameEn}
              onChange={(e) => setLeadNameEn(e.target.value)}
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-sx-ink">Author Name (GU)</span>
            <input
              type="text"
              value={leadNameGu}
              onChange={(e) => setLeadNameGu(e.target.value)}
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-sx-ink">Designation (EN)</span>
            <input
              type="text"
              value={leadRoleEn}
              onChange={(e) => setLeadRoleEn(e.target.value)}
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-sx-ink">Designation (GU)</span>
            <input
              type="text"
              value={leadRoleGu}
              onChange={(e) => setLeadRoleGu(e.target.value)}
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-sx-ink">Quote Highlight (EN)</span>
            <input
              type="text"
              value={leadQuoteEn}
              onChange={(e) => setLeadQuoteEn(e.target.value)}
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-sx-ink">Quote Highlight (GU)</span>
            <input
              type="text"
              value={leadQuoteGu}
              onChange={(e) => setLeadQuoteGu(e.target.value)}
              className="w-full h-10 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-sx-ink">Full Statement (EN)</span>
            <textarea
              rows={3}
              value={leadBodyEn}
              onChange={(e) => setLeadBodyEn(e.target.value)}
              className="w-full p-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-sx-ink">Full Statement (GU)</span>
            <textarea
              rows={3}
              value={leadBodyGu}
              onChange={(e) => setLeadBodyGu(e.target.value)}
              className="w-full p-3 rounded-md bg-sx-canvas border border-sx-line text-sm text-sx-ink"
            />
          </label>
        </div>
      </div>
    </div>
  );
};
