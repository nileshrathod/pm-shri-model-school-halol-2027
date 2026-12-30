import React, { useState } from 'react';
import { SchoolCrest } from './SchoolCrest';

interface EditorialPlateProps {
  imageUrl?: string;
  alt: string;
  theme?: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  className?: string;
  aspectClass?: string;
  objectPositionClass?: string;
  showOverlayCaption?: boolean;
}

export const EditorialPlate: React.FC<EditorialPlateProps> = ({
  imageUrl,
  alt,
  theme = 'campus',
  eyebrow,
  title,
  subtitle,
  className = '',
  aspectClass = 'aspect-[16/10]',
  objectPositionClass = 'object-center',
  showOverlayCaption = false,
}) => {
  const [failed, setFailed] = useState(false);

  if (imageUrl && imageUrl.trim() && !failed) {
    return (
      <div className={`relative overflow-hidden bg-sx-surface border border-sx-line ${aspectClass} ${className}`}>
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover ${objectPositionClass}`}
          onError={() => setFailed(true)}
        />
        {showOverlayCaption && (title || subtitle || eyebrow) && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-5 pt-10 pb-4 text-white">
            {eyebrow && (
              <div className="font-mono text-[11px] text-white/85 tracking-wide">
                {eyebrow}
              </div>
            )}
            {title && (
              <p className="mt-0.5 font-serif text-lg sm:text-xl font-semibold leading-snug text-white">
                {title}
              </p>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-white/85 line-clamp-1">
                {subtitle}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-sx-surface border border-sx-line flex flex-col justify-between p-6 sm:p-8 ${aspectClass} ${className}`}
      role="img"
      aria-label={alt}
    >
      {/* Subtle architectural academic line-art backdrop */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.14] pointer-events-none"
        viewBox="0 0 600 380"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id={`grid-${theme}`} width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" stroke="var(--sx-accent)" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="600" height="380" fill={`url(#grid-${theme})`} />
        {theme === 'campus' && (
          <g stroke="var(--sx-accent)" strokeWidth="1.5">
            <path d="M80 310H520" />
            <path d="M120 310V170L300 105L480 170V310" />
            <path d="M165 310V195H225V310M270 310V195H330V310M375 310V195H435V310" />
            <circle cx="300" cy="148" r="16" stroke="var(--sx-heritage)" strokeWidth="1.8" />
          </g>
        )}
        {theme === 'cultural' && (
          <g stroke="var(--sx-heritage)" strokeWidth="1.5">
            <circle cx="300" cy="190" r="115" />
            <circle cx="300" cy="190" r="78" strokeDasharray="6 6" />
            <circle cx="300" cy="190" r="40" stroke="var(--sx-accent)" />
            <path d="M300 60V320M170 190H430M208 98L392 282M392 98L208 282" strokeOpacity="0.6" />
          </g>
        )}
        {theme === 'sports' && (
          <g stroke="var(--sx-accent)" strokeWidth="1.5">
            <rect x="70" y="75" width="460" height="230" rx="115" />
            <rect x="120" y="110" width="360" height="160" rx="80" stroke="var(--sx-heritage)" />
            <line x1="300" y1="75" x2="300" y2="305" />
            <circle cx="300" cy="190" r="36" />
          </g>
        )}
        {(theme === 'science' || theme === 'library') && (
          <g stroke="var(--sx-accent)" strokeWidth="1.5">
            <ellipse cx="300" cy="190" rx="145" ry="54" transform="rotate(24 300 190)" />
            <ellipse cx="300" cy="190" rx="145" ry="54" transform="rotate(-24 300 190)" />
            <ellipse cx="300" cy="190" rx="145" ry="54" stroke="var(--sx-heritage)" />
            <circle cx="300" cy="190" r="14" fill="var(--sx-heritage)" fillOpacity="0.3" />
          </g>
        )}
      </svg>

      {/* Top archival folio strip */}
      <div className="relative z-10 flex items-center justify-between gap-4 border-b border-sx-line pb-3">
        <span className="font-mono text-xs text-sx-ink-subtle tracking-wide">
          {eyebrow || 'UDISE · 24170308307'}
        </span>
        <SchoolCrest size={34} />
      </div>

      {/* Center / bottom editorial plate caption */}
      <div className="relative z-10 mt-auto pt-8">
        <p className="font-serif text-xl sm:text-2xl font-medium text-sx-ink leading-snug max-w-md">
          {title || 'PM SHRI Model School, Halol'}
        </p>
        {subtitle && (
          <p className="mt-2 text-sm text-sx-ink-muted max-w-md leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};
