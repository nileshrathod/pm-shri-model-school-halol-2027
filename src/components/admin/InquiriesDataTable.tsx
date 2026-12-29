import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  Download,
  Eye,
  FileDown,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useSchoolData } from '../../contexts/SchoolDataContext';
import { PaginationBar } from '../PaginationBar';
import { ConfirmModal } from '../ConfirmModal';
import { escapeCsvCell } from '../../lib/utils';
import type { ContactInquiry } from '../../types/school';

type SortField = 'createdAt' | 'senderName' | 'email' | 'subject' | 'status';

export const InquiriesDataTable: React.FC = () => {
  const { data, toggleInquiryStatus, deleteInquiry } = useSchoolData();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'new' | 'reviewed'>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [pageSize, setPageSize] = useState<number | 'all'>(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [viewingInquiry, setViewingInquiry] = useState<ContactInquiry | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const totalCount = data.inquiries.length;
  const newCount = data.inquiries.filter((i) => i.status === 'new').length;
  const reviewedCount = data.inquiries.filter((i) => i.status === 'reviewed').length;

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = data.inquiries.filter((inq) => {
      if (statusFilter !== 'all' && inq.status !== statusFilter) return false;
      const dateYmd = inq.createdAt.slice(0, 10);
      if (fromDate && dateYmd < fromDate) return false;
      if (toDate && dateYmd > toDate) return false;
      if (!q) return true;
      const haystack = `${inq.senderName} ${inq.email} ${inq.phone} ${inq.subject} ${inq.message} ${dateYmd} ${inq.status}`.toLowerCase();
      return haystack.includes(q);
    });

    return [...list].sort((a, b) => {
      const aVal = a[sortField] || '';
      const bVal = b[sortField] || '';
      const cmp = aVal.localeCompare(bVal);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [data.inquiries, search, statusFilter, fromDate, toDate, sortField, sortDir]);

  const pagedRows = useMemo(() => {
    if (pageSize === 'all') return filteredAndSorted;
    const start = (currentPage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, pageSize, currentPage]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'createdAt' ? 'desc' : 'asc');
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="w-3.5 h-3.5 opacity-45" />;
    return sortDir === 'asc' ? <ArrowUp className="w-3.5 h-3.5" /> : <ArrowDown className="w-3.5 h-3.5" />;
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setFromDate('');
    setToDate('');
    setCurrentPage(1);
  };

  const handleExportCsv = () => {
    const headers = ['Date', 'Sender Name', 'Email', 'Phone', 'Subject', 'Message', 'Status'];
    const rows = filteredAndSorted.map((row) => [
      row.createdAt.slice(0, 10),
      row.senderName,
      row.email,
      row.phone || '',
      row.subject,
      row.message,
      row.status,
    ]);
    const csvLines = [headers, ...rows].map((r) => r.map(escapeCsvCell).join(','));
    const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pmshri-halol-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = () => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(`${data.settings.schoolName.en} — Contact Inquiries Report`, 40, 40);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const filterSummary = [
      `UDISE: ${data.settings.udiseCode}`,
      `Generated: ${new Date().toLocaleDateString('en-IN')}`,
      `Status: ${statusFilter.toUpperCase()}`,
      fromDate ? `From: ${fromDate}` : null,
      toDate ? `To: ${toDate}` : null,
      search.trim() ? `Search: "${search.trim()}"` : null,
      `Rows: ${filteredAndSorted.length}`,
    ]
      .filter(Boolean)
      .join('  |  ');
    doc.text(filterSummary, 40, 56);

    autoTable(doc, {
      startY: 70,
      head: [['Date', 'Sender', 'Email / Phone', 'Subject', 'Message', 'Status']],
      body: filteredAndSorted.map((row) => [
        row.createdAt.slice(0, 10),
        row.senderName,
        row.phone ? `${row.email}\n${row.phone}` : row.email,
        row.subject,
        row.message,
        row.status === 'new' ? 'New' : 'Reviewed',
      ]),
      styles: { fontSize: 8, cellPadding: 5, overflow: 'linebreak' },
      headStyles: { fillColor: [24, 52, 94], textColor: [255, 255, 255] },
      columnStyles: {
        0: { cellWidth: 68 },
        1: { cellWidth: 110 },
        2: { cellWidth: 140 },
        3: { cellWidth: 120 },
        4: { cellWidth: 265 },
        5: { cellWidth: 55 },
      },
      didDrawPage: () => {
        const pageCount = doc.getNumberOfPages();
        const current = doc.getCurrentPageInfo().pageNumber;
        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.text(
          `Page ${current} of ${pageCount}`,
          pageWidth - 40,
          doc.internal.pageSize.getHeight() - 22,
          { align: 'right' }
        );
      },
    });

    doc.save(`pmshri-halol-inquiries-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Summary Counters & Exports */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="grid grid-cols-3 gap-3 max-w-md w-full">
          <div className="p-3.5 rounded-lg bg-sx-surface-elevated border border-sx-line">
            <div className="text-xs text-sx-ink-subtle">Total</div>
            <div className="font-mono text-xl font-semibold text-sx-ink tabular-nums">{totalCount}</div>
          </div>
          <div className="p-3.5 rounded-lg bg-sx-surface-elevated border border-sx-line">
            <div className="text-xs text-sx-ink-subtle">New</div>
            <div className="font-mono text-xl font-semibold text-sx-heritage tabular-nums">{newCount}</div>
          </div>
          <div className="p-3.5 rounded-lg bg-sx-surface-elevated border border-sx-line">
            <div className="text-xs text-sx-ink-subtle">Reviewed</div>
            <div className="font-mono text-xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {reviewedCount}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredAndSorted.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-sx-line-strong bg-sx-surface-elevated text-xs font-medium text-sx-ink hover:bg-sx-surface disabled:opacity-40 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={filteredAndSorted.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium hover:bg-sx-accent-hover disabled:opacity-40 transition-colors"
          >
            <FileDown className="w-4 h-4" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="p-4 rounded-lg bg-sx-surface-elevated border border-sx-line grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-4 space-y-1">
          <label className="text-xs text-sx-ink-subtle block">Search Inquiries</label>
          <div className="relative">
            <Search className="w-4 h-4 text-sx-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Name, email, phone, subject, message..."
              className="w-full h-9 pl-9 pr-3 rounded-md bg-sx-canvas border border-sx-line text-xs text-sx-ink"
            />
          </div>
        </div>

        <div className="md:col-span-2 space-y-1">
          <label className="text-xs text-sx-ink-subtle block">Status</label>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'all' | 'new' | 'reviewed');
              setCurrentPage(1);
            }}
            className="w-full h-9 px-2.5 rounded-md bg-sx-canvas border border-sx-line text-xs text-sx-ink"
          >
            <option value="all">All</option>
            <option value="new">New</option>
            <option value="reviewed">Reviewed</option>
          </select>
        </div>

        <div className="md:col-span-2 space-y-1">
          <label className="text-xs text-sx-ink-subtle block">From Date</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full h-9 px-2.5 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono text-sx-ink"
          />
        </div>

        <div className="md:col-span-2 space-y-1">
          <label className="text-xs text-sx-ink-subtle block">To Date</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full h-9 px-2.5 rounded-md bg-sx-canvas border border-sx-line text-xs font-mono text-sx-ink"
          />
        </div>

        <div className="md:col-span-2">
          <button
            type="button"
            onClick={resetFilters}
            className="w-full h-9 px-3 rounded-md border border-sx-line bg-sx-surface text-xs font-medium text-sx-ink hover:bg-sx-canvas transition-colors"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* DataTable */}
      <div className="rounded-lg border border-sx-line bg-sx-surface-elevated overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-sx-line bg-sx-surface text-xs text-sx-ink-subtle">
              <th className="py-3 px-4">
                <button
                  type="button"
                  onClick={() => handleSort('createdAt')}
                  className="inline-flex items-center gap-1 font-semibold hover:text-sx-ink"
                >
                  <span>Date</span>
                  {renderSortIcon('createdAt')}
                </button>
              </th>
              <th className="py-3 px-4">
                <button
                  type="button"
                  onClick={() => handleSort('senderName')}
                  className="inline-flex items-center gap-1 font-semibold hover:text-sx-ink"
                >
                  <span>Sender</span>
                  {renderSortIcon('senderName')}
                </button>
              </th>
              <th className="py-3 px-4">
                <button
                  type="button"
                  onClick={() => handleSort('email')}
                  className="inline-flex items-center gap-1 font-semibold hover:text-sx-ink"
                >
                  <span>Email</span>
                  {renderSortIcon('email')}
                </button>
              </th>
              <th className="py-3 px-4">
                <button
                  type="button"
                  onClick={() => handleSort('subject')}
                  className="inline-flex items-center gap-1 font-semibold hover:text-sx-ink"
                >
                  <span>Subject</span>
                  {renderSortIcon('subject')}
                </button>
              </th>
              <th className="py-3 px-4">
                <button
                  type="button"
                  onClick={() => handleSort('status')}
                  className="inline-flex items-center gap-1 font-semibold hover:text-sx-ink"
                >
                  <span>Status</span>
                  {renderSortIcon('status')}
                </button>
              </th>
              <th className="py-3 px-4 text-right font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-sx-line">
            {pagedRows.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 px-4 text-center text-sm text-sx-ink-muted">
                  No contact inquiries recorded yet. Submissions sent from the Contact page appear here automatically.
                </td>
              </tr>
            ) : (
              pagedRows.map((row) => (
                <tr key={row.id} className="hover:bg-sx-surface/50">
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-sx-ink-muted whitespace-nowrap">
                    {row.createdAt.slice(0, 10)}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-sx-ink">
                    <div>{row.senderName}</div>
                    {row.phone && <div className="text-xs font-mono text-sx-ink-subtle">{row.phone}</div>}
                  </td>
                  <td className="py-3.5 px-4 text-sx-ink-muted">{row.email}</td>
                  <td className="py-3.5 px-4 text-sx-ink max-w-xs truncate">{row.subject}</td>
                  <td className="py-3.5 px-4 text-xs font-semibold">
                    <span className={row.status === 'new' ? 'text-sx-heritage' : 'text-emerald-700 dark:text-emerald-400'}>
                      {row.status === 'new' ? 'New' : 'Reviewed'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setViewingInquiry(row)}
                        className="p-1.5 rounded border border-sx-line bg-sx-canvas text-sx-ink hover:bg-sx-surface"
                        title="View Full Inquiry"
                        aria-label="View Full Inquiry"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleInquiryStatus(row.id)}
                        className="px-2.5 py-1 rounded border border-sx-line bg-sx-canvas text-xs text-sx-ink hover:bg-sx-surface whitespace-nowrap"
                      >
                        {row.status === 'new' ? 'Mark Reviewed' : 'Mark New'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingId(row.id)}
                        className="p-1.5 rounded border border-sx-line bg-sx-canvas text-red-700 dark:text-red-400 hover:bg-red-600/10"
                        title="Delete Inquiry"
                        aria-label="Delete Inquiry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <PaginationBar
        totalItems={filteredAndSorted.length}
        unfilteredTotal={data.inquiries.length}
        pageSize={pageSize}
        currentPage={currentPage}
        pageSizeOptions={[10, 25, 50, 100, 'all']}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />

      {/* Full Inquiry Modal */}
      {viewingInquiry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewingInquiry(null);
          }}
        >
          <div className="w-full max-w-lg bg-sx-surface-elevated border border-sx-line rounded-lg shadow-xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-sx-line pb-3">
              <div>
                <div className="text-xs font-mono text-sx-ink-subtle tabular-nums">
                  {viewingInquiry.createdAt.slice(0, 10)} ·{' '}
                  {viewingInquiry.status === 'new' ? 'New' : 'Reviewed'}
                </div>
                <h3 className="font-serif text-xl font-semibold text-sx-ink mt-0.5">
                  {viewingInquiry.subject}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingInquiry(null)}
                className="p-1.5 rounded border border-sx-line text-sx-ink"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-sx-ink-muted space-y-1">
              <div>
                <strong className="text-sx-ink">Sender:</strong> {viewingInquiry.senderName}
              </div>
              <div>
                <strong className="text-sx-ink">Email:</strong> {viewingInquiry.email}
              </div>
              {viewingInquiry.phone && (
                <div>
                  <strong className="text-sx-ink">Phone:</strong> {viewingInquiry.phone}
                </div>
              )}
            </div>

            <div className="p-4 rounded-md bg-sx-surface border border-sx-line text-sm text-sx-ink whitespace-pre-wrap leading-relaxed">
              {viewingInquiry.message}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-sx-line">
              <button
                type="button"
                onClick={() => {
                  toggleInquiryStatus(viewingInquiry.id);
                  setViewingInquiry((prev) =>
                    prev ? { ...prev, status: prev.status === 'new' ? 'reviewed' : 'new' } : null
                  );
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-sx-accent text-sx-accent-contrast text-xs font-medium hover:bg-sx-accent-hover"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {viewingInquiry.status === 'new' ? 'Mark Reviewed' : 'Mark as New'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={deletingId !== null}
        title="Delete Contact Inquiry"
        description="Are you sure you want to permanently remove this inquiry record?"
        onCancel={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) deleteInquiry(deletingId);
          setDeletingId(null);
        }}
      />
    </div>
  );
};
