import type { PaletteId } from '../lib/palettes';

export type Language = 'en' | 'gu';

export interface BilingualText {
  en: string;
  gu: string;
}

export type AdminRole = 'super_admin' | 'content_admin' | 'editor';

export type SchoolDayStatus = 'open' | 'closed' | 'half_day';

export type EventCategory =
  | 'academic'
  | 'cultural'
  | 'sports'
  | 'holiday'
  | 'vacation'
  | 'exam'
  | 'national'
  | 'workshop';

export type NoticeCategory =
  | 'general'
  | 'admission'
  | 'exam'
  | 'holiday'
  | 'scholarship'
  | 'circular';

export type FormCategory =
  | 'Scholarship'
  | 'Admission'
  | 'Competition'
  | 'Certificate'
  | 'Examination'
  | 'Sports'
  | 'Alumni'
  | 'General';

export type BoardGrade = 'Class 10' | 'Class 12';
export type BoardStream = 'General' | 'Science' | 'Commerce' | 'Arts';

export interface AnnouncementTickerConfig {
  enabled: boolean;
  text: BilingualText;
  bgColor: string;
  textColor: string;
  fontSizePx: number;
  speed: 'fast' | 'normal' | 'slow';
  linkUrl: string;
}

export interface WelcomePopupConfig {
  enabled: boolean;
  layoutMode: 'image' | 'document';
  title: BilingualText;
  message: BilingualText;
  imageUrl: string;
  documentUrl: string;
  documentType: 'PDF' | 'Word' | 'Other';
  documentLabel: BilingualText;
  ctaText: BilingualText;
  ctaUrl: string;
}

export interface SchoolSettings {
  palette: PaletteId;
  schoolName: BilingualText;
  shortName: BilingualText;
  tagline: BilingualText;
  udiseCode: string;
  establishedYear: string;
  boardName: BilingualText;
  mediumOfInstruction: BilingualText;
  educationLevels: BilingualText;
  schoolType: BilingualText;
  address: BilingualText;
  pinCode: string;
  phone: string;
  email: string;
  officeHours: BilingualText;
  googleMapsUrl: string;
  latitude: string;
  longitude: string;
  youtubeUrl: string;
  youtubeHandle: string;
  instagramUrl: string;
  instagramHandle: string;
  gsebPortalUrl: string;
  gsebLogoUrl: string;
  leadershipMessage: {
    approved: boolean;
    authorName: BilingualText;
    authorRole: BilingualText;
    quote: BilingualText;
    body: BilingualText;
  };
  announcementTicker: AnnouncementTickerConfig;
  welcomePopup: WelcomePopupConfig;
}

export interface SchoolEvent {
  id: string;
  title: BilingualText;
  summary: BilingualText;
  description: BilingualText;
  category: EventCategory;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  timeRange?: string;
  location: BilingualText;
  schoolStatus: SchoolDayStatus;
  published: boolean;
  linkedAlbumId?: string;
  linkedVideoId?: string;
  createdAt: string;
}

export interface SchoolNotice {
  id: string;
  title: BilingualText;
  body: BilingualText;
  category: NoticeCategory;
  publishedDate: string; // YYYY-MM-DD
  expiryDate?: string;   // YYYY-MM-DD
  pinned: boolean;
  published: boolean;
  attachmentUrl?: string;
  attachmentLabel?: BilingualText;
  referenceNumber?: string;
}

export interface MediaAsset {
  id: string;
  albumId: string;
  url: string;
  caption: BilingualText;
  photographer?: string;
  dateTaken?: string;
  approved: boolean;
  downloadable: boolean;
  isVisualCard?: boolean;
  visualTheme?: string;
}

export interface PhotoAlbum {
  id: string;
  title: BilingualText;
  description: BilingualText;
  year: number;
  category: string;
  coverImageUrl: string;
  coverVisualTheme?: string;
  eventDate: string;
  published: boolean;
}

export interface SchoolVideo {
  id: string;
  title: BilingualText;
  description: BilingualText;
  youtubeUrl: string;
  youtubeId: string;
  videoType: 'video' | 'short' | 'playlist' | 'channel';
  category: string;
  channelName: string;
  year: number;
  publishedDate: string;
  published: boolean;
}

export interface BoardResultRecord {
  id: string;
  academicYear: string;
  grade: BoardGrade;
  stream: BoardStream;
  appearedCount: number | null;
  passedCount: number | null;
  passPercentage: number | null;
  distinctionCount: number | null;
  firstClassCount: number | null;
  verified: boolean;
  notes: BilingualText;
}

export interface SchoolFormItem {
  id: string;
  title: BilingualText;
  description: BilingualText;
  category: FormCategory;
  fileType: 'PDF' | 'Word' | 'External';
  fileUrl: string;
  updatedDate: string;
  published: boolean;
  academicYear: string;
}

export interface StaffProfile {
  id: string;
  name: BilingualText;
  designation: BilingualText;
  department: BilingualText;
  qualifications: BilingualText;
  qualificationsVerified: boolean;
  bio: BilingualText;
  email?: string;
  showEmailPublicly: boolean;
  joiningYear?: string;
  approved: boolean;
  avatarInitials: string;
}

export interface ContactInquiry {
  id: string;
  senderName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'new' | 'reviewed';
  createdAt: string; // ISO string
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorEmail: string;
  actorRole: AdminRole;
  action: string;
  entityType: string;
  summary: string;
}

export interface SchoolDataset {
  settings: SchoolSettings;
  events: SchoolEvent[];
  notices: SchoolNotice[];
  albums: PhotoAlbum[];
  mediaAssets: MediaAsset[];
  videos: SchoolVideo[];
  boardResults: BoardResultRecord[];
  forms: SchoolFormItem[];
  staff: StaffProfile[];
  inquiries: ContactInquiry[];
  adminUsers: AdminUser[];
  auditLogs: AuditLogEntry[];
}
