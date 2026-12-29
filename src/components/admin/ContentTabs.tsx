import React, { useState } from 'react';
import { Check, Edit3, Plus, Trash2, Youtube } from 'lucide-react';
import { useSchoolData } from '../../contexts/SchoolDataContext';
import { ConfirmModal } from '../ConfirmModal';
import { generateId, getYouTubeEmbedUrl, parseYouTubeInput } from '../../lib/utils';
import type {
  AdminRole,
  BoardGrade,
  BoardResultRecord,
  BoardStream,
  EventCategory,
  FormCategory,
  MediaAsset,
  NoticeCategory,
  PhotoAlbum,
  SchoolDayStatus,
  SchoolEvent,
  SchoolFormItem,
  SchoolNotice,
  SchoolVideo,
  StaffProfile,
} from '../../types/school';

const FORM_CATEGORIES: FormCategory[] = [
  'Scholarship',
  'Admission',
  'Competition',
  'Certificate',
  'Examination',
  'Sports',
  'Alumni',
  'General',
];

/* ==========================================================================
   1. Events Admin Tab
   ========================================================================== */
export const EventsAdminTab: React.FC = () => {
  const { data, upsertEvent, deleteEvent } = useSchoolData();
  const [editing, setEditing] = useState<SchoolEvent | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const startNew = () => {
    const today = new Date().toISOString().slice(0, 10);
    setEditing({
      id: generateId('evt'),
      title: { en: '', gu: '' },
      summary: { en: '', gu: '' },
      description: { en: '', gu: '' },
      category: 'academic',
      startDate: today,
      endDate: today,
      timeRange: '',
      location: { en: 'PM SHRI Model School, Halol', gu: 'પીએમ શ્રી મોડેલ સ્કૂલ, હાલોલ' },
      schoolStatus: 'open',
      published: true,
      createdAt: new Date().toISOString(),
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.en.trim()) return;
    upsertEvent({
      ...editing,
      endDate: editing.endDate || editing.startDate,
    });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-semibold text-sx-ink">
            Events, Holidays & Vacations
          </h2>
          <p className="text-xs text-sx-ink-muted">
            Manage single-day events, public holidays, and multi-day Gujarat academic vacations.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium hover:bg-sx-accent-hover"
        >
          <Plus className="w-4 h-4" />
          <span>Add Event</span>
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-accent space-y-4"
        >
          <h3 className="font-serif text-lg font-semibold text-sx-ink">Event Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium">Title (English) *</span>
              <input
                required
                value={editing.title.en}
                onChange={(e) => setEditing({ ...editing, title: { ...editing.title, en: e.target.value } })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Title (Gujarati)</span>
              <input
                value={editing.title.gu}
                onChange={(e) => setEditing({ ...editing, title: { ...editing.title, gu: e.target.value } })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Start Date *</span>
              <input
                type="date"
                required
                value={editing.startDate}
                onChange={(e) => setEditing({ ...editing, startDate: e.target.value })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">End Date (for multi-day vacations)</span>
              <input
                type="date"
                value={editing.endDate}
                onChange={(e) => setEditing({ ...editing, endDate: e.target.value })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Category</span>
              <select
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value as EventCategory })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs"
              >
                {(['academic', 'cultural', 'sports', 'holiday', 'vacation', 'exam', 'national', 'workshop'] as EventCategory[]).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">School Day Status</span>
              <select
                value={editing.schoolStatus}
                onChange={(e) => setEditing({ ...editing, schoolStatus: e.target.value as SchoolDayStatus })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs"
              >
                <option value="open">School Open</option>
                <option value="closed">School Closed</option>
                <option value="half_day">Half Day</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Summary (English)</span>
              <input
                value={editing.summary.en}
                onChange={(e) => setEditing({ ...editing, summary: { ...editing.summary, en: e.target.value } })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Summary (Gujarati)</span>
              <input
                value={editing.summary.gu}
                onChange={(e) => setEditing({ ...editing, summary: { ...editing.summary, gu: e.target.value } })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Description (English)</span>
              <textarea
                rows={3}
                value={editing.description.en}
                onChange={(e) => setEditing({ ...editing, description: { ...editing.description, en: e.target.value } })}
                className="w-full p-2.5 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Description (Gujarati)</span>
              <textarea
                rows={3}
                value={editing.description.gu}
                onChange={(e) => setEditing({ ...editing, description: { ...editing.description, gu: e.target.value } })}
                className="w-full p-2.5 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-sx-line">
            <label className="inline-flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={editing.published}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                className="w-4 h-4 accent-sx-accent"
              />
              <span>Published on public calendar & events</span>
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-3.5 py-2 rounded-md border border-sx-line text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium"
              >
                Save Event
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="divide-y divide-sx-line rounded-lg border border-sx-line bg-sx-surface-elevated">
        {data.events.map((ev) => (
          <div key={ev.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono text-sx-ink-subtle tabular-nums">
                {ev.startDate}
                {ev.endDate && ev.endDate !== ev.startDate ? ` – ${ev.endDate}` : ''} · {ev.category} ·{' '}
                {ev.schoolStatus} · {ev.published ? 'Published' : 'Draft'}
              </div>
              <div className="font-serif text-base font-semibold text-sx-ink mt-0.5">{ev.title.en}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditing(ev)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-sx-line text-xs hover:bg-sx-surface"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleteId(ev.id)}
                className="p-1.5 rounded border border-sx-line text-red-700 dark:text-red-400 hover:bg-red-600/10"
                aria-label="Delete event"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={deleteId !== null}
        title="Delete Event"
        description="Remove this event from the school calendar and listings?"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteEvent(deleteId);
          setDeleteId(null);
        }}
      />
    </div>
  );
};

/* ==========================================================================
   2. Notices Admin Tab
   ========================================================================== */
export const NoticesAdminTab: React.FC = () => {
  const { data, upsertNotice, deleteNotice } = useSchoolData();
  const [editing, setEditing] = useState<SchoolNotice | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const startNew = () => {
    setEditing({
      id: generateId('not'),
      title: { en: '', gu: '' },
      body: { en: '', gu: '' },
      category: 'general',
      publishedDate: new Date().toISOString().slice(0, 10),
      expiryDate: '',
      pinned: false,
      published: true,
      attachmentUrl: '',
      attachmentLabel: { en: '', gu: '' },
      referenceNumber: '',
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.en.trim()) return;
    upsertNotice({
      ...editing,
      expiryDate: editing.expiryDate?.trim() || undefined,
      attachmentUrl: editing.attachmentUrl?.trim() || undefined,
    });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-semibold text-sx-ink">Notices & Circulars</h2>
          <p className="text-xs text-sx-ink-muted">Pin important notices and set automatic expiry dates.</p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium"
        >
          <Plus className="w-4 h-4" />
          <span>Add Notice</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-accent space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium">Title (English) *</span>
              <input
                required
                value={editing.title.en}
                onChange={(e) => setEditing({ ...editing, title: { ...editing.title, en: e.target.value } })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Title (Gujarati)</span>
              <input
                value={editing.title.gu}
                onChange={(e) => setEditing({ ...editing, title: { ...editing.title, gu: e.target.value } })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Category</span>
              <select
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value as NoticeCategory })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs"
              >
                {(['general', 'admission', 'exam', 'holiday', 'scholarship', 'circular'] as NoticeCategory[]).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Reference Number</span>
              <input
                value={editing.referenceNumber || ''}
                onChange={(e) => setEditing({ ...editing, referenceNumber: e.target.value })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Published Date</span>
              <input
                type="date"
                value={editing.publishedDate}
                onChange={(e) => setEditing({ ...editing, publishedDate: e.target.value })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Expiry Date (Optional — auto-hides after date)</span>
              <input
                type="date"
                value={editing.expiryDate || ''}
                onChange={(e) => setEditing({ ...editing, expiryDate: e.target.value })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Body (English)</span>
              <textarea
                rows={3}
                value={editing.body.en}
                onChange={(e) => setEditing({ ...editing, body: { ...editing.body, en: e.target.value } })}
                className="w-full p-2.5 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Body (Gujarati)</span>
              <textarea
                rows={3}
                value={editing.body.gu}
                onChange={(e) => setEditing({ ...editing, body: { ...editing.body, gu: e.target.value } })}
                className="w-full p-2.5 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
            <label className="md:col-span-2 block space-y-1">
              <span className="text-xs font-medium">Attachment URL (Optional PDF / Portal Link)</span>
              <input
                value={editing.attachmentUrl || ''}
                onChange={(e) => setEditing({ ...editing, attachmentUrl: e.target.value })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono"
              />
            </label>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-sx-line">
            <div className="flex items-center gap-4 text-xs">
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={editing.pinned}
                  onChange={(e) => setEditing({ ...editing, pinned: e.target.checked })}
                  className="w-4 h-4 accent-sx-accent"
                />
                <span>Pinned</span>
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={editing.published}
                  onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                  className="w-4 h-4 accent-sx-accent"
                />
                <span>Published</span>
              </label>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(null)} className="px-3.5 py-2 rounded-md border border-sx-line text-xs">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium">
                Save Notice
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="divide-y divide-sx-line rounded-lg border border-sx-line bg-sx-surface-elevated">
        {data.notices.map((n) => (
          <div key={n.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono text-sx-ink-subtle">
                {n.publishedDate} · {n.category} · {n.pinned ? 'Pinned · ' : ''}
                {n.published ? 'Published' : 'Draft'}
              </div>
              <div className="font-serif text-base font-semibold text-sx-ink mt-0.5">{n.title.en}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => upsertNotice({ ...n, pinned: !n.pinned })}
                className="px-2.5 py-1.5 rounded border border-sx-line text-xs hover:bg-sx-surface"
              >
                {n.pinned ? 'Unpin' : 'Pin'}
              </button>
              <button
                type="button"
                onClick={() => setEditing(n)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-sx-line text-xs hover:bg-sx-surface"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleteId(n.id)}
                className="p-1.5 rounded border border-sx-line text-red-700 dark:text-red-400 hover:bg-red-600/10"
                aria-label="Delete notice"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={deleteId !== null}
        title="Delete Notice"
        description="Are you sure you want to delete this notice?"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteNotice(deleteId);
          setDeleteId(null);
        }}
      />
    </div>
  );
};

/* ==========================================================================
   3. Albums & Media Admin Tab
   ========================================================================== */
export const AlbumsMediaAdminTab: React.FC = () => {
  const { data, upsertAlbum, deleteAlbum, upsertMediaAsset, deleteMediaAsset } = useSchoolData();
  const [editingAlbum, setEditingAlbum] = useState<PhotoAlbum | null>(null);
  const [newAsset, setNewAsset] = useState<MediaAsset | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'album' | 'asset'; id: string } | null>(null);

  const startNewAlbum = () => {
    setEditingAlbum({
      id: generateId('alb'),
      title: { en: '', gu: '' },
      description: { en: '', gu: '' },
      year: new Date().getFullYear(),
      category: 'Campus',
      coverImageUrl: '',
      coverVisualTheme: 'campus',
      eventDate: new Date().toISOString().slice(0, 10),
      published: true,
    });
  };

  const startNewAsset = (albumId: string) => {
    setNewAsset({
      id: generateId('med'),
      albumId,
      url: '',
      caption: { en: '', gu: '' },
      dateTaken: new Date().toISOString().slice(0, 10),
      approved: true,
      downloadable: true,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-semibold text-sx-ink">Albums & Media Assets</h2>
          <p className="text-xs text-sx-ink-muted">
            Create photo albums, add campus photography URLs/paths, and approve editor submissions.
          </p>
        </div>
        <button
          type="button"
          onClick={startNewAlbum}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium"
        >
          <Plus className="w-4 h-4" />
          <span>New Album</span>
        </button>
      </div>

      {editingAlbum && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!editingAlbum.title.en.trim()) return;
            upsertAlbum(editingAlbum);
            setEditingAlbum(null);
          }}
          className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-accent space-y-4"
        >
          <h3 className="font-serif text-lg font-semibold">Album Metadata</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium">Album Title (EN) *</span>
              <input
                required
                value={editingAlbum.title.en}
                onChange={(e) => setEditingAlbum({ ...editingAlbum, title: { ...editingAlbum.title, en: e.target.value } })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Album Title (GU)</span>
              <input
                value={editingAlbum.title.gu}
                onChange={(e) => setEditingAlbum({ ...editingAlbum, title: { ...editingAlbum.title, gu: e.target.value } })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Year</span>
              <input
                type="number"
                value={editingAlbum.year}
                onChange={(e) => setEditingAlbum({ ...editingAlbum, year: Number(e.target.value) })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Category</span>
              <input
                value={editingAlbum.category}
                onChange={(e) => setEditingAlbum({ ...editingAlbum, category: e.target.value })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
            <label className="md:col-span-2 block space-y-1">
              <span className="text-xs font-medium">Cover Photo URL / Path (Optional)</span>
              <input
                value={editingAlbum.coverImageUrl}
                onChange={(e) => setEditingAlbum({ ...editingAlbum, coverImageUrl: e.target.value })}
                placeholder="/assets/photos/cover.jpg or https://..."
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Description (EN)</span>
              <textarea
                rows={2}
                value={editingAlbum.description.en}
                onChange={(e) => setEditingAlbum({ ...editingAlbum, description: { ...editingAlbum.description, en: e.target.value } })}
                className="w-full p-2.5 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Description (GU)</span>
              <textarea
                rows={2}
                value={editingAlbum.description.gu}
                onChange={(e) => setEditingAlbum({ ...editingAlbum, description: { ...editingAlbum.description, gu: e.target.value } })}
                className="w-full p-2.5 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditingAlbum(null)} className="px-3.5 py-2 rounded-md border border-sx-line text-xs">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium">
              Save Album
            </button>
          </div>
        </form>
      )}

      {newAsset && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newAsset.caption.en.trim()) return;
            upsertMediaAsset(newAsset);
            setNewAsset(null);
          }}
          className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-accent space-y-4"
        >
          <h3 className="font-serif text-lg font-semibold">Add Photo Asset</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="md:col-span-2 block space-y-1">
              <span className="text-xs font-medium">Image URL or Static Path</span>
              <input
                value={newAsset.url}
                onChange={(e) => setNewAsset({ ...newAsset, url: e.target.value })}
                placeholder="/assets/photos/campus-01.jpg or https://..."
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Caption (English) *</span>
              <input
                required
                value={newAsset.caption.en}
                onChange={(e) => setNewAsset({ ...newAsset, caption: { ...newAsset.caption, en: e.target.value } })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Caption (Gujarati)</span>
              <input
                value={newAsset.caption.gu}
                onChange={(e) => setNewAsset({ ...newAsset, caption: { ...newAsset.caption, gu: e.target.value } })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setNewAsset(null)} className="px-3.5 py-2 rounded-md border border-sx-line text-xs">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium">
              Add Photo
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {data.albums.map((album) => {
          const items = data.mediaAssets.filter((m) => m.albumId === album.id);
          return (
            <div key={album.id} className="rounded-lg border border-sx-line bg-sx-surface-elevated overflow-hidden">
              <div className="p-4 bg-sx-surface border-b border-sx-line flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-mono text-sx-ink-subtle">
                    {album.year} · {album.category} · {items.length} media items
                  </div>
                  <div className="font-serif text-base font-semibold text-sx-ink">{album.title.en}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startNewAsset(album.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-sx-accent text-sx-accent-contrast text-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingAlbum(album)}
                    className="px-2.5 py-1.5 rounded border border-sx-line bg-sx-surface-elevated text-xs"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ type: 'album', id: album.id })}
                    className="p-1.5 rounded border border-sx-line bg-sx-surface-elevated text-red-700 dark:text-red-400"
                    aria-label="Delete album"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="divide-y divide-sx-line">
                {items.map((asset) => (
                  <div key={asset.id} className="p-3.5 px-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <div className="text-sx-ink font-medium truncate">{asset.caption.en}</div>
                      <div className="font-mono text-sx-ink-subtle">
                        {asset.url || 'Archival Plate'} · {asset.approved ? 'Approved' : 'Pending Approval'}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => upsertMediaAsset({ ...asset, approved: !asset.approved })}
                        className="px-2.5 py-1 rounded border border-sx-line hover:bg-sx-surface"
                      >
                        {asset.approved ? 'Unapprove' : 'Approve'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ type: 'asset', id: asset.id })}
                        className="p-1 rounded border border-sx-line text-red-700 dark:text-red-400"
                        aria-label="Delete media asset"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmModal
        open={deleteTarget !== null}
        title={deleteTarget?.type === 'album' ? 'Delete Photo Album' : 'Delete Media Asset'}
        description="This action permanently removes the selected media item(s)."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget?.type === 'album') deleteAlbum(deleteTarget.id);
          if (deleteTarget?.type === 'asset') deleteMediaAsset(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};

/* ==========================================================================
   4. YouTube Videos Admin Tab
   ========================================================================== */
export const VideosAdminTab: React.FC = () => {
  const { data, upsertVideo, deleteVideo } = useSchoolData();
  const [editing, setEditing] = useState<SchoolVideo | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const startNew = () => {
    setEditing({
      id: generateId('vid'),
      title: { en: '', gu: '' },
      description: { en: '', gu: '' },
      youtubeUrl: '',
      youtubeId: '',
      videoType: 'video',
      category: 'Cultural',
      channelName: 'PMSHRI MODEL SCHOOL HALOL',
      year: new Date().getFullYear(),
      publishedDate: new Date().toISOString().slice(0, 10),
      published: true,
    });
  };

  const handleUrlChange = (raw: string) => {
    if (!editing) return;
    const parsed = parseYouTubeInput(raw);
    setEditing({
      ...editing,
      youtubeUrl: raw,
      youtubeId: parsed.youtubeId,
      videoType: parsed.videoType,
    });
  };

  const previewEmbed = editing ? getYouTubeEmbedUrl(editing.youtubeId, editing.videoType) : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-semibold text-sx-ink">YouTube Videos & Shorts</h2>
          <p className="text-xs text-sx-ink-muted">
            Paste any YouTube watch URL, Shorts URL, Playlist URL, or 11-character ID for automatic parsing.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium"
        >
          <Plus className="w-4 h-4" />
          <span>Add YouTube Video</span>
        </button>
      </div>

      {editing && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!editing.title.en.trim() || !editing.youtubeUrl.trim()) return;
            const parsed = parseYouTubeInput(editing.youtubeUrl);
            upsertVideo({
              ...editing,
              youtubeUrl: parsed.normalizedUrl || editing.youtubeUrl,
              youtubeId: parsed.youtubeId || editing.youtubeId,
              videoType: parsed.videoType,
            });
            setEditing(null);
          }}
          className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-accent space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="md:col-span-2 block space-y-1">
              <span className="text-xs font-medium">YouTube URL or Video ID *</span>
              <input
                required
                value={editing.youtubeUrl}
                onChange={(e) => handleUrlChange(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or https://www.youtube.com/shorts/..."
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono"
              />
              {editing.youtubeId && (
                <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                  Detected {editing.videoType.toUpperCase()} ID: {editing.youtubeId}
                </span>
              )}
            </label>

            {previewEmbed && (
              <div className="md:col-span-2 aspect-video max-w-md rounded-md overflow-hidden border border-sx-line bg-black">
                <iframe src={previewEmbed} title="Video Preview" className="w-full h-full" />
              </div>
            )}

            <label className="block space-y-1">
              <span className="text-xs font-medium">Title (English) *</span>
              <input
                required
                value={editing.title.en}
                onChange={(e) => setEditing({ ...editing, title: { ...editing.title, en: e.target.value } })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Title (Gujarati)</span>
              <input
                value={editing.title.gu}
                onChange={(e) => setEditing({ ...editing, title: { ...editing.title, gu: e.target.value } })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Category</span>
              <input
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Year</span>
              <input
                type="number"
                value={editing.year}
                onChange={(e) => setEditing({ ...editing, year: Number(e.target.value) })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono"
              />
            </label>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-sx-line">
            <label className="inline-flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={editing.published}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                className="w-4 h-4 accent-sx-accent"
              />
              <span>Published</span>
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(null)} className="px-3.5 py-2 rounded-md border border-sx-line text-xs">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium">
                Save Video
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="divide-y divide-sx-line rounded-lg border border-sx-line bg-sx-surface-elevated">
        {data.videos.map((v) => (
          <div key={v.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Youtube className="w-5 h-5 text-sx-heritage shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-mono text-sx-ink-subtle">
                  {v.videoType} · {v.category} · {v.year} · {v.published ? 'Published' : 'Draft'}
                </div>
                <div className="font-serif text-base font-semibold text-sx-ink">{v.title.en}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditing(v)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-sx-line text-xs"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleteId(v.id)}
                className="p-1.5 rounded border border-sx-line text-red-700 dark:text-red-400"
                aria-label="Delete video"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={deleteId !== null}
        title="Delete Video"
        description="Remove this video from the YouTube gallery?"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteVideo(deleteId);
          setDeleteId(null);
        }}
      />
    </div>
  );
};

/* ==========================================================================
   5. Board Results Admin Tab
   ========================================================================== */
export const ResultsAdminTab: React.FC = () => {
  const { data, upsertBoardResult, deleteBoardResult } = useSchoolData();
  const [editing, setEditing] = useState<BoardResultRecord | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const startNew = () => {
    setEditing({
      id: generateId('res'),
      academicYear: '2025-26',
      grade: 'Class 10',
      stream: 'General',
      appearedCount: null,
      passedCount: null,
      passPercentage: null,
      distinctionCount: null,
      firstClassCount: null,
      verified: false,
      notes: { en: '', gu: '' },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-semibold text-sx-ink">GSEB Board Results</h2>
          <p className="text-xs text-sx-ink-muted">Enter official Class 10 & Class 12 figures and mark verified once confirmed.</p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium"
        >
          <Plus className="w-4 h-4" />
          <span>Add Board Result</span>
        </button>
      </div>

      {editing && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            upsertBoardResult(editing);
            setEditing(null);
          }}
          className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-accent space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium">Academic Year</span>
              <input
                required
                value={editing.academicYear}
                onChange={(e) => setEditing({ ...editing, academicYear: e.target.value })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Grade</span>
              <select
                value={editing.grade}
                onChange={(e) => setEditing({ ...editing, grade: e.target.value as BoardGrade })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs"
              >
                <option value="Class 10">Class 10</option>
                <option value="Class 12">Class 12</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Stream</span>
              <select
                value={editing.stream}
                onChange={(e) => setEditing({ ...editing, stream: e.target.value as BoardStream })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs"
              >
                {(['General', 'Science', 'Commerce', 'Arts'] as BoardStream[]).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Appeared</span>
              <input
                type="number"
                value={editing.appearedCount ?? ''}
                onChange={(e) => setEditing({ ...editing, appearedCount: e.target.value === '' ? null : Number(e.target.value) })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Passed</span>
              <input
                type="number"
                value={editing.passedCount ?? ''}
                onChange={(e) => setEditing({ ...editing, passedCount: e.target.value === '' ? null : Number(e.target.value) })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Pass %</span>
              <input
                type="number"
                step="0.01"
                value={editing.passPercentage ?? ''}
                onChange={(e) => setEditing({ ...editing, passPercentage: e.target.value === '' ? null : Number(e.target.value) })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Distinction Count</span>
              <input
                type="number"
                value={editing.distinctionCount ?? ''}
                onChange={(e) => setEditing({ ...editing, distinctionCount: e.target.value === '' ? null : Number(e.target.value) })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">First Class Count</span>
              <input
                type="number"
                value={editing.firstClassCount ?? ''}
                onChange={(e) => setEditing({ ...editing, firstClassCount: e.target.value === '' ? null : Number(e.target.value) })}
                className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono"
              />
            </label>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-sx-line">
            <label className="inline-flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={editing.verified}
                onChange={(e) => setEditing({ ...editing, verified: e.target.checked })}
                className="w-4 h-4 accent-sx-accent"
              />
              <span>Verified by School Office</span>
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(null)} className="px-3.5 py-2 rounded-md border border-sx-line text-xs">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium">Save Result</button>
            </div>
          </div>
        </form>
      )}

      <div className="divide-y divide-sx-line rounded-lg border border-sx-line bg-sx-surface-elevated">
        {data.boardResults.map((r) => (
          <div key={r.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono text-sx-ink-subtle">
                {r.academicYear} · {r.grade} ({r.stream}) · {r.verified ? 'Verified' : 'Pending Verification'}
              </div>
              <div className="text-sm font-semibold text-sx-ink mt-0.5 font-mono tabular-nums">
                Pass: {r.passPercentage !== null ? `${r.passPercentage}%` : 'Pending'} · Distinction: {r.distinctionCount ?? '—'} · First Class: {r.firstClassCount ?? '—'}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setEditing(r)} className="px-2.5 py-1.5 rounded border border-sx-line text-xs">Edit</button>
              <button type="button" onClick={() => setDeleteId(r.id)} className="p-1.5 rounded border border-sx-line text-red-700 dark:text-red-400" aria-label="Delete result">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={deleteId !== null}
        title="Delete Board Result"
        description="Permanently delete this board examination record?"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteBoardResult(deleteId);
          setDeleteId(null);
        }}
      />
    </div>
  );
};

/* ==========================================================================
   6. Forms & PDFs Admin Tab
   ========================================================================== */
export const FormsAdminTab: React.FC = () => {
  const { data, upsertForm, deleteForm } = useSchoolData();
  const [editing, setEditing] = useState<SchoolFormItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const startNew = () => {
    setEditing({
      id: generateId('frm'),
      title: { en: '', gu: '' },
      description: { en: '', gu: '' },
      category: 'General',
      fileType: 'PDF',
      fileUrl: '',
      updatedDate: new Date().toISOString().slice(0, 10),
      published: true,
      academicYear: '2026-27',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-semibold text-sx-ink">Downloadable Forms & PDFs</h2>
          <p className="text-xs text-sx-ink-muted">Manage school PDF/Word formats and official GSEB or scholarship portal links.</p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium"
        >
          <Plus className="w-4 h-4" />
          <span>Add Form</span>
        </button>
      </div>

      {editing && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!editing.title.en.trim() || !editing.fileUrl.trim()) return;
            upsertForm(editing);
            setEditing(null);
          }}
          className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-accent space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium">Form Title (EN) *</span>
              <input required value={editing.title.en} onChange={(e) => setEditing({ ...editing, title: { ...editing.title, en: e.target.value } })} className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm" />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Form Title (GU)</span>
              <input value={editing.title.gu} onChange={(e) => setEditing({ ...editing, title: { ...editing.title, gu: e.target.value } })} className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm" />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Category</span>
              <select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value as FormCategory })} className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs">
                {FORM_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">File Type</span>
              <select value={editing.fileType} onChange={(e) => setEditing({ ...editing, fileType: e.target.value as SchoolFormItem['fileType'] })} className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs">
                <option value="PDF">PDF</option>
                <option value="Word">Word</option>
                <option value="External">External Portal</option>
              </select>
            </label>
            <label className="md:col-span-2 block space-y-1">
              <span className="text-xs font-medium">File URL / Static Path *</span>
              <input required value={editing.fileUrl} onChange={(e) => setEditing({ ...editing, fileUrl: e.target.value })} placeholder="/assets/forms/admission.pdf or https://..." className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono" />
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-3.5 py-2 rounded-md border border-sx-line text-xs">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium">Save Form</button>
          </div>
        </form>
      )}

      <div className="divide-y divide-sx-line rounded-lg border border-sx-line bg-sx-surface-elevated">
        {data.forms.map((f) => (
          <div key={f.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono text-sx-ink-subtle">{f.category} · {f.fileType} · {f.published ? 'Published' : 'Draft'}</div>
              <div className="font-serif text-base font-semibold text-sx-ink">{f.title.en}</div>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => upsertForm({ ...f, published: !f.published })} className="px-2.5 py-1.5 rounded border border-sx-line text-xs">
                {f.published ? 'Set Draft' : 'Publish'}
              </button>
              <button type="button" onClick={() => setDeleteId(f.id)} className="p-1.5 rounded border border-sx-line text-red-700 dark:text-red-400" aria-label="Delete form">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={deleteId !== null}
        title="Delete Form"
        description="Remove this downloadable form from the website?"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteForm(deleteId);
          setDeleteId(null);
        }}
      />
    </div>
  );
};

/* ==========================================================================
   7. Staff Admin Tab
   ========================================================================== */
export const StaffAdminTab: React.FC = () => {
  const { data, upsertStaff, deleteStaff } = useSchoolData();
  const [editing, setEditing] = useState<StaffProfile | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const startNew = () => {
    setEditing({
      id: generateId('stf'),
      name: { en: '', gu: '' },
      designation: { en: '', gu: '' },
      department: { en: 'Secondary Wing', gu: 'માધ્યમિક વિભાગ' },
      qualifications: { en: '', gu: '' },
      qualificationsVerified: false,
      bio: { en: '', gu: '' },
      email: '',
      showEmailPublicly: false,
      approved: true,
      avatarInitials: 'FS',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-semibold text-sx-ink">Faculty & Staff Directory</h2>
          <p className="text-xs text-sx-ink-muted">Approve public profiles, verify qualifications, and control email visibility.</p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium"
        >
          <Plus className="w-4 h-4" />
          <span>Add Staff Member</span>
        </button>
      </div>

      {editing && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!editing.name.en.trim()) return;
            const initials = editing.name.en
              .split(/\s+/)
              .slice(0, 2)
              .map((w) => w[0]?.toUpperCase() || '')
              .join('') || 'ST';
            upsertStaff({ ...editing, avatarInitials: initials });
            setEditing(null);
          }}
          className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-accent space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium">Full Name (EN) *</span>
              <input required value={editing.name.en} onChange={(e) => setEditing({ ...editing, name: { ...editing.name, en: e.target.value } })} className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm" />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Full Name (GU)</span>
              <input value={editing.name.gu} onChange={(e) => setEditing({ ...editing, name: { ...editing.name, gu: e.target.value } })} className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm" />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Designation (EN)</span>
              <input value={editing.designation.en} onChange={(e) => setEditing({ ...editing, designation: { ...editing.designation, en: e.target.value } })} className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm" />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Department (EN)</span>
              <input value={editing.department.en} onChange={(e) => setEditing({ ...editing, department: { ...editing.department, en: e.target.value } })} className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm" />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Qualifications (EN)</span>
              <input value={editing.qualifications.en} onChange={(e) => setEditing({ ...editing, qualifications: { ...editing.qualifications, en: e.target.value } })} className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm" />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Official Email (Optional)</span>
              <input type="email" value={editing.email || ''} onChange={(e) => setEditing({ ...editing, email: e.target.value })} className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-sm" />
            </label>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-sx-line text-xs">
            <div className="flex flex-wrap gap-4">
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={editing.approved} onChange={(e) => setEditing({ ...editing, approved: e.target.checked })} className="w-4 h-4 accent-sx-accent" />
                <span>Approved for Public Directory</span>
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={editing.qualificationsVerified} onChange={(e) => setEditing({ ...editing, qualificationsVerified: e.target.checked })} className="w-4 h-4 accent-sx-accent" />
                <span>Qualifications Verified</span>
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={editing.showEmailPublicly} onChange={(e) => setEditing({ ...editing, showEmailPublicly: e.target.checked })} className="w-4 h-4 accent-sx-accent" />
                <span>Show Email Publicly</span>
              </label>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(null)} className="px-3.5 py-2 rounded-md border border-sx-line text-xs">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium">Save Profile</button>
            </div>
          </div>
        </form>
      )}

      <div className="divide-y divide-sx-line rounded-lg border border-sx-line bg-sx-surface-elevated">
        {data.staff.map((s) => (
          <div key={s.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono text-sx-ink-subtle">
                {s.department.en} · {s.approved ? 'Approved' : 'Pending'} · {s.qualificationsVerified ? 'Verified' : 'Unverified'}
              </div>
              <div className="font-serif text-base font-semibold text-sx-ink">{s.name.en}</div>
              <div className="text-xs text-sx-ink-muted">{s.designation.en}</div>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setEditing(s)} className="px-2.5 py-1.5 rounded border border-sx-line text-xs">Edit</button>
              <button type="button" onClick={() => setDeleteId(s.id)} className="p-1.5 rounded border border-sx-line text-red-700 dark:text-red-400" aria-label="Delete staff">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={deleteId !== null}
        title="Delete Staff Profile"
        description="Remove this faculty or department profile from the directory?"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteStaff(deleteId);
          setDeleteId(null);
        }}
      />
    </div>
  );
};

/* ==========================================================================
   8. Roles & Audit Log Admin Tab
   ========================================================================== */
export const RolesAuditAdminTab: React.FC = () => {
  const { data, addAdminUser, deleteAdminUser } = useSchoolData();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AdminRole>('editor');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!name.trim() || !email.trim() || password.length < 10) {
      setErrorMsg('Please enter a name, valid email, and a password of at least 10 characters.');
      return;
    }
    const res = await addAdminUser({ name: name.trim(), email: email.trim(), role, password });
    if (!res.ok) {
      setErrorMsg(res.error || 'Could not create admin account.');
      return;
    }
    setName('');
    setEmail('');
    setPassword('');
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="space-y-8">
      <div className="p-6 rounded-lg bg-sx-surface-elevated border border-sx-line space-y-4">
        <h2 className="font-serif text-xl font-semibold text-sx-ink">Administrator Accounts & RBAC</h2>
        {errorMsg && (
          <div className="p-3 rounded-md bg-red-600/10 border border-red-600/30 text-xs text-red-700 dark:text-red-300">
            {errorMsg}
          </div>
        )}
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <label className="block space-y-1">
            <span className="text-xs font-medium">Full Name</span>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium">Official Email</span>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium">Initial Password (10+ chars)</span>
            <input type="password" required minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium">Role</span>
            <select value={role} onChange={(e) => setRole(e.target.value as AdminRole)} className="w-full h-9 px-3 rounded-md bg-sx-canvas border border-sx-line text-xs">
              <option value="super_admin">Super Admin</option>
              <option value="content_admin">Content Admin</option>
              <option value="editor">Editor</option>
            </select>
          </label>
          <button type="submit" className="h-9 px-4 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium inline-flex items-center justify-center gap-1.5">
            {added ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{added ? 'Added' : 'Create Account'}</span>
          </button>
        </form>

        <div className="divide-y divide-sx-line border-t border-sx-line pt-2">
          {data.adminUsers.map((u) => (
            <div key={u.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-semibold text-sx-ink">{u.name}</div>
                <div className="font-mono text-sx-ink-subtle">
                  {u.email} · {u.role} · {u.isActive ? 'Active' : 'Revoked'}
                </div>
              </div>
              {data.adminUsers.length > 1 && (
                <button
                  type="button"
                  onClick={() => setDeleteId(u.id)}
                  className="p-1.5 rounded border border-sx-line text-red-700 dark:text-red-400"
                  aria-label="Delete admin user"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Audit Log */}
      <div className="rounded-lg border border-sx-line bg-sx-surface-elevated overflow-hidden">
        <div className="p-4 bg-sx-surface border-b border-sx-line">
          <h3 className="font-serif text-lg font-semibold text-sx-ink">Chronological Audit Log</h3>
        </div>
        <div className="divide-y divide-sx-line max-h-96 overflow-y-auto">
          {data.auditLogs.map((log) => (
            <div key={log.id} className="p-3.5 px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-mono font-semibold text-sx-accent">{log.action}</span>{' '}
                <span className="font-mono text-sx-ink-subtle">({log.entityType})</span> —{' '}
                <span className="text-sx-ink">{log.summary}</span>
              </div>
              <div className="font-mono text-sx-ink-subtle whitespace-nowrap tabular-nums">
                {log.actorRole} · {log.timestamp.slice(0, 16).replace('T', ' ')}
              </div>
            </div>
          ))}
        </div>
      </div>

      <ConfirmModal
        open={deleteId !== null}
        title="Remove Administrator Account"
        description="Revoke and remove this administrator account?"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteAdminUser(deleteId);
          setDeleteId(null);
        }}
      />
    </div>
  );
};
