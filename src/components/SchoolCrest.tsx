import React, { useState } from 'react';

interface SchoolCrestProps {
  size?: number;
  className?: string;
  showGsebEmblem?: boolean;
  gsebLogoUrl?: string;
}

export const SchoolCrest: React.FC<SchoolCrestProps> = ({
  size = 44,
  className = '',
  showGsebEmblem = false,
  gsebLogoUrl,
}) => {
  const [gsebImgError, setGsebImgError] = useState(false);

  if (showGsebEmblem && gsebLogoUrl && !gsebImgError) {
    return (
      <div
        className={`inline-flex items-center justify-center rounded-md bg-white p-1 border border-sx-line shrink-0 ${className}`}
        style={{ width: size, height: size }}
      >
        <img
          src={gsebLogoUrl}
          alt="Gujarat Secondary and Higher Secondary Education Board Emblem"
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain"
          onError={() => setGsebImgError(true)}
        />
      </div>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      role="img"
      aria-label="PM SHRI Model School, Halol Crest"
    >
      {/* Outer Institutional Shield */}
      <path
        d="M32 4L54 11.5V31.5C54 45.2 44.6 54.9 32 60C19.4 54.9 10 45.2 10 31.5V11.5L32 4Z"
        fill="var(--sx-accent)"
        stroke="var(--sx-heritage)"
        strokeWidth="2.4"
      />
      {/* Inner Hairline Shield */}
      <path
        d="M32 8.2L49.8 14.3V31.2C49.8 42.6 42.1 50.8 32 55.2C21.9 50.8 14.2 42.6 14.2 31.2V14.3L32 8.2Z"
        fill="none"
        stroke="var(--sx-heritage)"
        strokeOpacity="0.65"
        strokeWidth="1"
      />
      {/* Rising Sun Rays (Knowledge & PM SHRI Rising India) */}
      <path
        d="M32 16V12.5M25.5 18.2L23.5 15.2M38.5 18.2L40.5 15.2M21.5 23.2L18.4 22M42.5 23.2L45.6 22"
        stroke="var(--sx-heritage)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M23 28.5C23 23.8 27 20 32 20C37 20 41 23.8 41 28.5"
        fill="var(--sx-heritage)"
        fillOpacity="0.22"
        stroke="var(--sx-heritage)"
        strokeWidth="1.6"
      />
      {/* Open Academic Book */}
      <path
        d="M19 31.5C23.5 30.2 28.5 31.4 32 34.4C35.5 31.4 40.5 30.2 45 31.5V43C40.5 41.8 35.5 42.9 32 45.6C28.5 42.9 23.5 41.8 19 43V31.5Z"
        fill="var(--sx-accent-contrast)"
        fillOpacity="0.95"
      />
      <path d="M32 34.2V45.4" stroke="var(--sx-accent)" strokeWidth="1.5" />
      <path
        d="M22.5 35.5H28.5M22.5 39H28.5M35.5 35.5H41.5M35.5 39H41.5"
        stroke="var(--sx-accent)"
        strokeOpacity="0.55"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Heritage Bar */}
      <path
        d="M24 49.5H40"
        stroke="var(--sx-heritage)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
};
