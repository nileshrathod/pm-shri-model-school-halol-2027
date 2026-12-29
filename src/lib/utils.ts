import type { BilingualText, Language, SchoolEvent } from '../types/school';

export function resolveBilingual(text: BilingualText | undefined, lang: Language): string {
  if (!text) return '';
  if (lang === 'gu') {
    return text.gu && text.gu.trim().length > 0 ? text.gu : text.en;
  }
  return text.en && text.en.trim().length > 0 ? text.en : text.gu;
}

export function sanitizeHexColor(hex: string, fallback: string): string {
  const cleaned = hex.trim();
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(cleaned)) {
    return cleaned;
  }
  return fallback;
}

export function formatDisplayDate(isoDate: string, lang: Language): string {
  if (!isoDate) return '';
  const parts = isoDate.split('T')[0].split('-');
  if (parts.length !== 3) return isoDate;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat(lang === 'gu' ? 'gu-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateRange(startDate: string, endDate: string, lang: Language): string {
  if (!startDate) return '';
  if (!endDate || startDate === endDate) {
    return formatDisplayDate(startDate, lang);
  }
  return `${formatDisplayDate(startDate, lang)} – ${formatDisplayDate(endDate, lang)}`;
}

export function isNoticeActive(expiryDate?: string): boolean {
  if (!expiryDate) return true;
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate()
  ).padStart(2, '0')}`;
  return expiryDate >= todayStr;
}

export function parseYouTubeInput(input: string): {
  youtubeId: string;
  videoType: 'video' | 'short' | 'playlist' | 'channel';
  normalizedUrl: string;
} {
  const trimmed = input.trim();
  if (!trimmed) {
    return { youtubeId: '', videoType: 'video', normalizedUrl: '' };
  }

  // Raw 11-character video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return {
      youtubeId: trimmed,
      videoType: 'video',
      normalizedUrl: `https://www.youtube.com/watch?v=${trimmed}`,
    };
  }

  try {
    const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    const listParam = url.searchParams.get('list');
    const vParam = url.searchParams.get('v');

    if (url.pathname.includes('/shorts/')) {
      const id = url.pathname.split('/shorts/')[1]?.split('/')[0] || '';
      return {
        youtubeId: id,
        videoType: 'short',
        normalizedUrl: `https://www.youtube.com/shorts/${id}`,
      };
    }

    if (listParam && !vParam) {
      return {
        youtubeId: listParam,
        videoType: 'playlist',
        normalizedUrl: `https://www.youtube.com/playlist?list=${listParam}`,
      };
    }

    if (vParam) {
      return {
        youtubeId: vParam,
        videoType: 'video',
        normalizedUrl: `https://www.youtube.com/watch?v=${vParam}`,
      };
    }

    if (url.hostname === 'youtu.be') {
      const id = url.pathname.replace('/', '').split('/')[0] || '';
      return {
        youtubeId: id,
        videoType: 'video',
        normalizedUrl: `https://www.youtube.com/watch?v=${id}`,
      };
    }

    if (url.pathname.startsWith('/@')) {
      return {
        youtubeId: url.pathname.slice(1),
        videoType: 'channel',
        normalizedUrl: url.toString(),
      };
    }

    return { youtubeId: '', videoType: 'channel', normalizedUrl: url.toString() };
  } catch {
    return { youtubeId: '', videoType: 'video', normalizedUrl: trimmed };
  }
}

export function getYouTubeEmbedUrl(videoId: string, videoType: 'video' | 'short' | 'playlist' | 'channel'): string | null {
  if (!videoId || videoType === 'channel') return null;
  if (videoType === 'playlist') {
    return `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(videoId)}`;
  }
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`;
}

function addDaysYmd(ymd: string, days: number): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}${String(dt.getUTCMonth() + 1).padStart(2, '0')}${String(
    dt.getUTCDate()
  ).padStart(2, '0')}`;
}

export function buildGoogleCalendarUrl(event: SchoolEvent, lang: Language, schoolName: string): string {
  const title = resolveBilingual(event.title, lang);
  const details = `${resolveBilingual(event.description, lang)}\n\n${schoolName}`;
  const location = resolveBilingual(event.location, lang);
  const startCompact = event.startDate.replace(/-/g, '');
  const endExclusive = addDaysYmd(event.endDate || event.startDate, 1);

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${startCompact}/${endExclusive}`,
    details,
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function escapeIcs(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

export function downloadIcsFile(event: SchoolEvent, lang: Language, schoolName: string): void {
  const title = resolveBilingual(event.title, lang);
  const description = `${resolveBilingual(event.description, lang)} — ${schoolName}`;
  const location = resolveBilingual(event.location, lang);
  const startCompact = event.startDate.replace(/-/g, '');
  const endExclusive = addDaysYmd(event.endDate || event.startDate, 1);
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PM SHRI Model School Halol//Academic Calendar//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${event.id}@pmshrimodelschoolhalol.edu.in`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART;VALUE=DATE:${startCompact}`,
    `DTEND;VALUE=DATE:${endExclusive}`,
    `SUMMARY:${escapeIcs(title)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    `LOCATION:${escapeIcs(location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${event.id}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  // CSV formula-injection neutralization
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}
