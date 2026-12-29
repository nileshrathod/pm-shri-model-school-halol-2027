import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { INITIAL_SCHOOL_DATA } from '../data/initialSchoolData';
import { useTheme } from './ThemeContext';
import type {
  AdminRole,
  AnnouncementTickerConfig,
  BoardResultRecord,
  ContactInquiry,
  MediaAsset,
  PhotoAlbum,
  SchoolDataset,
  SchoolEvent,
  SchoolFormItem,
  SchoolNotice,
  SchoolSettings,
  SchoolVideo,
  StaffProfile,
  WelcomePopupConfig,
} from '../types/school';

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
}

export interface AuthStatusInfo {
  authConfigured: boolean;
  setupAvailable: boolean;
  r2Configured: boolean;
}

interface SchoolDataContextValue {
  data: SchoolDataset;
  loading: boolean;
  apiError: string | null;
  authUser: AuthenticatedAdmin | null;
  authStatus: AuthStatusInfo;
  loginAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  setupFirstAdmin: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => void;
  refreshData: () => Promise<void>;
  updateSettings: (partial: Partial<SchoolSettings>) => Promise<void>;
  updateMarquee: (ticker: AnnouncementTickerConfig) => Promise<void>;
  updateWelcomePopup: (popup: WelcomePopupConfig) => Promise<void>;
  upsertEvent: (event: SchoolEvent) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  upsertNotice: (notice: SchoolNotice) => Promise<void>;
  deleteNotice: (id: string) => Promise<void>;
  upsertAlbum: (album: PhotoAlbum) => Promise<void>;
  deleteAlbum: (id: string) => Promise<void>;
  upsertMediaAsset: (asset: MediaAsset) => Promise<void>;
  deleteMediaAsset: (id: string) => Promise<void>;
  upsertVideo: (video: SchoolVideo) => Promise<void>;
  deleteVideo: (id: string) => Promise<void>;
  upsertBoardResult: (record: BoardResultRecord) => Promise<void>;
  deleteBoardResult: (id: string) => Promise<void>;
  upsertForm: (form: SchoolFormItem) => Promise<void>;
  deleteForm: (id: string) => Promise<void>;
  upsertStaff: (profile: StaffProfile) => Promise<void>;
  deleteStaff: (id: string) => Promise<void>;
  submitContactInquiry: (
    payload: Omit<ContactInquiry, 'id' | 'status' | 'createdAt'>
  ) => Promise<{ ok: boolean; error?: string }>;
  toggleInquiryStatus: (id: string) => Promise<void>;
  deleteInquiry: (id: string) => Promise<void>;
  addAdminUser: (user: {
    name: string;
    email: string;
    role: AdminRole;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  deleteAdminUser: (id: string) => Promise<void>;
}

const SchoolDataContext = createContext<SchoolDataContextValue | undefined>(undefined);

export const SchoolDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { applyPalette } = useTheme();
  const [data, setData] = useState<SchoolDataset>(INITIAL_SCHOOL_DATA);
  const [loading, setLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);

  // Bearer session token is held strictly in React memory (never localStorage or sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const authTokenRef = useRef<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthenticatedAdmin | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatusInfo>({
    authConfigured: false,
    setupAvailable: false,
    r2Configured: false,
  });

  useEffect(() => {
    authTokenRef.current = authToken;
  }, [authToken]);

  const fetchAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/status', { cache: 'no-store' });
      if (res.ok) {
        const json = (await res.json()) as AuthStatusInfo;
        setAuthStatus(json);
      }
    } catch {
      // ignore
    }
  }, []);

  const refreshData = useCallback(
    async (overrideToken?: string | null) => {
      const tokenToUse = overrideToken !== undefined ? overrideToken : authTokenRef.current;
      try {
        const endpoint = tokenToUse ? '/api/admin/bootstrap' : '/api/bootstrap';
        const headers: Record<string, string> = {};
        if (tokenToUse) {
          headers.Authorization = `Bearer ${tokenToUse}`;
        }
        const res = await fetch(endpoint, { cache: 'no-store', headers });

        if (res.status === 401 && tokenToUse) {
          authTokenRef.current = null;
          setAuthToken(null);
          setAuthUser(null);
          const pubRes = await fetch('/api/bootstrap', { cache: 'no-store' });
          if (pubRes.ok) {
            const pubJson = await pubRes.json();
            setData((prev) => ({ ...prev, ...pubJson, inquiries: [], adminUsers: [], auditLogs: [] }));
            if (pubJson.settings?.palette) applyPalette(pubJson.settings.palette);
          }
          return;
        }

        if (!res.ok) {
          throw new Error(`API returned ${res.status}`);
        }

        const json = await res.json();
        setData((prev) => ({
          ...prev,
          ...json,
          inquiries: Array.isArray(json.inquiries) ? json.inquiries : tokenToUse ? prev.inquiries : [],
          adminUsers: Array.isArray(json.adminUsers) ? json.adminUsers : tokenToUse ? prev.adminUsers : [],
          auditLogs: Array.isArray(json.auditLogs) ? json.auditLogs : tokenToUse ? prev.auditLogs : [],
        }));
        if (json.settings?.palette) {
          applyPalette(json.settings.palette);
        }
        setApiError(null);
      } catch (err) {
        setApiError(err instanceof Error ? err.message : 'Unable to reach school API');
      } finally {
        setLoading(false);
      }
    },
    [applyPalette]
  );

  useEffect(() => {
    void refreshData(null);
    void fetchAuthStatus();
  }, [refreshData, fetchAuthStatus]);

  const adminFetch = useCallback(
    async (path: string, method: string, body?: unknown): Promise<{ ok: boolean; error?: string }> => {
      if (!authToken) return { ok: false, error: 'Not signed in' };
      try {
        const res = await fetch(path, {
          method,
          cache: 'no-store',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: body !== undefined ? JSON.stringify(body) : undefined,
        });
        if (res.status === 401) {
          setAuthToken(null);
          setAuthUser(null);
          return { ok: false, error: 'Session expired. Please sign in again.' };
        }
        if (!res.ok) {
          const errJson = (await res.json().catch(() => ({}))) as { error?: string };
          return { ok: false, error: errJson.error || `Request failed (${res.status})` };
        }
        await refreshData(authToken);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
      }
    },
    [authToken, refreshData]
  );

  const loginAdmin = useCallback(
    async (email: string, password: string) => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const json = (await res.json().catch(() => ({}))) as {
          token?: string;
          user?: AuthenticatedAdmin;
          error?: string;
        };
        if (!res.ok || !json.token || !json.user) {
          return { ok: false, error: json.error || 'Sign in failed.' };
        }
        setAuthToken(json.token);
        setAuthUser(json.user);
        await refreshData(json.token);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Unable to reach authentication service.' };
      }
    },
    [refreshData]
  );

  const setupFirstAdmin = useCallback(
    async (name: string, email: string, password: string) => {
      try {
        const res = await fetch('/api/auth/setup', {
          method: 'POST',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password }),
        });
        const json = (await res.json().catch(() => ({}))) as {
          token?: string;
          user?: AuthenticatedAdmin;
          error?: string;
        };
        if (!res.ok || !json.token || !json.user) {
          return { ok: false, error: json.error || 'Administrator setup failed.' };
        }
        setAuthToken(json.token);
        setAuthUser(json.user);
        await fetchAuthStatus();
        await refreshData(json.token);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Unable to complete administrator setup.' };
      }
    },
    [fetchAuthStatus, refreshData]
  );

  const logoutAdmin = useCallback(() => {
    setAuthToken(null);
    setAuthUser(null);
    void refreshData(null);
  }, [refreshData]);

  const updateSettings = useCallback(
    async (partial: Partial<SchoolSettings>) => {
      if (partial.palette) applyPalette(partial.palette);
      await adminFetch('/api/admin/settings', 'PUT', partial);
    },
    [adminFetch, applyPalette]
  );

  const updateMarquee = useCallback(
    async (ticker: AnnouncementTickerConfig) => {
      await adminFetch('/api/admin/settings', 'PUT', { announcementTicker: ticker });
    },
    [adminFetch]
  );

  const updateWelcomePopup = useCallback(
    async (popup: WelcomePopupConfig) => {
      await adminFetch('/api/admin/settings', 'PUT', { welcomePopup: popup });
    },
    [adminFetch]
  );

  const upsertEvent = useCallback(
    async (event: SchoolEvent) => {
      await adminFetch('/api/admin/events', 'PUT', event);
    },
    [adminFetch]
  );

  const deleteEvent = useCallback(
    async (id: string) => {
      await adminFetch(`/api/admin/events/${encodeURIComponent(id)}`, 'DELETE');
    },
    [adminFetch]
  );

  const upsertNotice = useCallback(
    async (notice: SchoolNotice) => {
      await adminFetch('/api/admin/notices', 'PUT', notice);
    },
    [adminFetch]
  );

  const deleteNotice = useCallback(
    async (id: string) => {
      await adminFetch(`/api/admin/notices/${encodeURIComponent(id)}`, 'DELETE');
    },
    [adminFetch]
  );

  const upsertAlbum = useCallback(
    async (album: PhotoAlbum) => {
      await adminFetch('/api/admin/albums', 'PUT', album);
    },
    [adminFetch]
  );

  const deleteAlbum = useCallback(
    async (id: string) => {
      await adminFetch(`/api/admin/albums/${encodeURIComponent(id)}`, 'DELETE');
    },
    [adminFetch]
  );

  const upsertMediaAsset = useCallback(
    async (asset: MediaAsset) => {
      await adminFetch('/api/admin/media', 'PUT', asset);
    },
    [adminFetch]
  );

  const deleteMediaAsset = useCallback(
    async (id: string) => {
      await adminFetch(`/api/admin/media/${encodeURIComponent(id)}`, 'DELETE');
    },
    [adminFetch]
  );

  const upsertVideo = useCallback(
    async (video: SchoolVideo) => {
      await adminFetch('/api/admin/videos', 'PUT', video);
    },
    [adminFetch]
  );

  const deleteVideo = useCallback(
    async (id: string) => {
      await adminFetch(`/api/admin/videos/${encodeURIComponent(id)}`, 'DELETE');
    },
    [adminFetch]
  );

  const upsertBoardResult = useCallback(
    async (record: BoardResultRecord) => {
      await adminFetch('/api/admin/results', 'PUT', record);
    },
    [adminFetch]
  );

  const deleteBoardResult = useCallback(
    async (id: string) => {
      await adminFetch(`/api/admin/results/${encodeURIComponent(id)}`, 'DELETE');
    },
    [adminFetch]
  );

  const upsertForm = useCallback(
    async (form: SchoolFormItem) => {
      await adminFetch('/api/admin/forms', 'PUT', form);
    },
    [adminFetch]
  );

  const deleteForm = useCallback(
    async (id: string) => {
      await adminFetch(`/api/admin/forms/${encodeURIComponent(id)}`, 'DELETE');
    },
    [adminFetch]
  );

  const upsertStaff = useCallback(
    async (profile: StaffProfile) => {
      await adminFetch('/api/admin/staff', 'PUT', profile);
    },
    [adminFetch]
  );

  const deleteStaff = useCallback(
    async (id: string) => {
      await adminFetch(`/api/admin/staff/${encodeURIComponent(id)}`, 'DELETE');
    },
    [adminFetch]
  );

  const submitContactInquiry = useCallback(
    async (payload: Omit<ContactInquiry, 'id' | 'status' | 'createdAt'>) => {
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          return { ok: false, error: json.error || 'Could not submit inquiry.' };
        }
        if (authToken) {
          await refreshData(authToken);
        }
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while submitting inquiry.' };
      }
    },
    [authToken, refreshData]
  );

  const toggleInquiryStatus = useCallback(
    async (id: string) => {
      const current = data.inquiries.find((i) => i.id === id);
      const nextStatus = current?.status === 'new' ? 'reviewed' : 'new';
      await adminFetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, 'PATCH', { status: nextStatus });
    },
    [data.inquiries, adminFetch]
  );

  const deleteInquiry = useCallback(
    async (id: string) => {
      await adminFetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, 'DELETE');
    },
    [adminFetch]
  );

  const addAdminUser = useCallback(
    async (user: { name: string; email: string; role: AdminRole; password: string }) => {
      return adminFetch('/api/admin/users', 'POST', user);
    },
    [adminFetch]
  );

  const deleteAdminUser = useCallback(
    async (id: string) => {
      await adminFetch(`/api/admin/users/${encodeURIComponent(id)}`, 'DELETE');
    },
    [adminFetch]
  );

  return (
    <SchoolDataContext.Provider
      value={{
        data,
        loading,
        apiError,
        authUser,
        authStatus,
        loginAdmin,
        setupFirstAdmin,
        logoutAdmin,
        refreshData,
        updateSettings,
        updateMarquee,
        updateWelcomePopup,
        upsertEvent,
        deleteEvent,
        upsertNotice,
        deleteNotice,
        upsertAlbum,
        deleteAlbum,
        upsertMediaAsset,
        deleteMediaAsset,
        upsertVideo,
        deleteVideo,
        upsertBoardResult,
        deleteBoardResult,
        upsertForm,
        deleteForm,
        upsertStaff,
        deleteStaff,
        submitContactInquiry,
        toggleInquiryStatus,
        deleteInquiry,
        addAdminUser,
        deleteAdminUser,
      }}
    >
      {children}
    </SchoolDataContext.Provider>
  );
};

export function useSchoolData(): SchoolDataContextValue {
  const ctx = useContext(SchoolDataContext);
  if (!ctx) {
    throw new Error('useSchoolData must be used within SchoolDataProvider');
  }
  return ctx;
}
