import React from 'react';
import { Link } from 'react-router-dom';
import { useSchoolData } from '../contexts/SchoolDataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { sanitizeHexColor } from '../lib/utils';
import type { AnnouncementTickerConfig } from '../types/school';

interface AnnouncementTickerProps {
  overrideConfig?: AnnouncementTickerConfig;
  previewMode?: boolean;
}

const SPEED_SECONDS: Record<AnnouncementTickerConfig['speed'], number> = {
  fast: 22,
  normal: 36,
  slow: 54,
};

export const AnnouncementTicker: React.FC<AnnouncementTickerProps> = ({
  overrideConfig,
  previewMode = false,
}) => {
  const { data, loading } = useSchoolData();
  const { bi } = useLanguage();
  const { theme } = useTheme();

  // Never flash a disabled marquee bar before settings finish loading
  if (!previewMode && loading) {
    return null;
  }

  const config = overrideConfig || data.settings.announcementTicker;
  if (!config || !config.enabled) {
    return null;
  }

  const message = bi(config.text).trim();
  if (!message) {
    return null;
  }

  const rawBgColor = sanitizeHexColor(config.bgColor, '#18345e');
  const bgColor = theme === 'dark' && rawBgColor.toLowerCase() === '#18345e' ? '#141414' : rawBgColor;
  const textColor = sanitizeHexColor(config.textColor, '#faf8f4');
  const fontSizePx = Math.min(24, Math.max(12, Number(config.fontSizePx) || 14));
  const durationSec = SPEED_SECONDS[config.speed] || 36;
  const linkUrl = (config.linkUrl || '').trim();
  const isExternal = /^https?:\/\//i.test(linkUrl);

  const trackContent = (
    <div
      className="sx-marquee-track items-center"
      style={{ animationDuration: `${durationSec}s` }}
    >
      {[0, 1].map((dup) => (
        <span
          key={dup}
          aria-hidden={dup === 1}
          className="inline-flex items-center whitespace-nowrap pr-16 font-medium"
          style={{ fontSize: `${fontSizePx}px`, lineHeight: 1.5 }}
        >
          <span>{message}</span>
          <span className="mx-8 opacity-45" aria-hidden="true">
            ·
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      className="sx-marquee-wrapper w-full overflow-x-clip border-b border-sx-line select-none"
      style={{ backgroundColor: bgColor, color: textColor }}
      role="region"
      aria-label="School announcement ticker"
    >
      {linkUrl && !previewMode ? (
        isExternal ? (
          <a
            href={linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block py-2.5 focus-visible:outline-offset-[-2px]"
          >
            {trackContent}
          </a>
        ) : (
          <Link to={linkUrl} className="block py-2.5 focus-visible:outline-offset-[-2px]">
            {trackContent}
          </Link>
        )
      ) : (
        <div className="py-2.5">{trackContent}</div>
      )}
    </div>
  );
};
