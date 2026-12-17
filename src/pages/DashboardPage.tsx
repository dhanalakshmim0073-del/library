import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Printer,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { ReportModal } from '../components/ReportModal';
import { useApp } from '../context/AppContext';
import { formatINR } from '../logic/fineCalculator';
import type { PolicyCheckRecord } from '../types/library';

type FilterStatus = 'ALL' | 'FINE_REQUIRED' | 'WAIVED' | 'NO_FINE';

export function DashboardPage() {
  const {
    history,
    deleteHistoryRecord,
    clearHistory,
    restoreSampleHistory,
    navigate,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('ALL');
  const [confirmClear, setConfirmClear] = useState(false);
  const [selectedRecord, setSelectedRecord] =
    useState<PolicyCheckRecord | null>(null);

  const stats = useMemo(() => {
    const totalChecked = history.length;
    const totalFinesApplicable = history.filter((r) => r.outputs.F).length;
    const totalFinesWaived = history.filter(
      (r) => r.status === 'WAIVED'
    ).length;
    const totalFineAmount = history.reduce(
      (sum, r) => sum + r.fineResult.netPayable,
      0
    );

    const fineRequiredCount = history.filter(
      (r) => r.status === 'FINE_REQUIRED'
    ).length;
    const noFineCount = history.filter((r) => r.status === 'NO_FINE').length;

    const triggerCounts = {
      late: history.filter((r) => r.inputs.P).length,
      damaged: history.filter((r) => r.inputs.Q).length,
      lost: history.filter((r) => r.inputs.R).length,
      specialLate: history.filter((r) => r.outputs.C).length,
      exempted: history.filter((r) => r.inputs.T).length,
    };

    return {
      totalChecked,
      totalFinesApplicable,
      totalFinesWaived,
      totalFineAmount,
      fineRequiredCount,
      noFineCount,
      triggerCounts,
    };
  }, [history]);

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return history.filter((item) => {
      const matchesStatus =
        statusFilter === 'ALL' || item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.studentId.toLowerCase().includes(q) ||
        item.studentName.toLowerCase().includes(q) ||
        item.bookId.toLowerCase().includes(q) ||
        item.bookName.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [history, searchQuery, statusFilter]);

  const handleExportAllCsv = () => {
    const headers = [
      'Check ID',
      'Date',
      'Student ID',
      'Student Name',
      'Membership',
      'Book ID',
      'Book Name',
      'Category',
      'Overdue Days',
      'P',
      'Q',
      'R',
      'S',
      'T',
      'F',
      'W',
      'D',
      'C',
      'Result',
      'Net Fine (INR)',
    ];

    const rows = filteredHistory.map((r) =>
      [
        r.id,
        new Date(r.checkedAt).toISOString().split('T')[0],
        `"${r.studentId}"`,
        `"${r.studentName}"`,
        r.membershipType,
        `"${r.bookId}"`,
        `"${r.bookName.replace(/"/g, '""')}"`,
        r.bookCategory,
        r.overdueDays,
        r.inputs.P ? 'T' : 'F',
        r.inputs.Q ? 'T' : 'F',
        r.inputs.R ? 'T' : 'F',
        r.inputs.S ? 'T' : 'F',
        r.inputs.T ? 'T' : 'F',
        r.outputs.F ? 'T' : 'F',
        r.outputs.W ? 'T' : 'F',
        r.outputs.D ? 'T' : 'F',
        r.outputs.C ? 'T' : 'F',
        `"${r.statusLabel}"`,
        r.fineResult.netPayable,
      ].join(',')
    );

    const blob = new Blob([[headers.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'library-fines-history-report.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Chart geometry helpers
  const maxTrigger = Math.max(
    1,
    stats.triggerCounts.late,
    stats.triggerCounts.damaged,
    stats.triggerCounts.lost,
    stats.triggerCounts.specialLate,
    stats.triggerCounts.exempted
  );

  const totalForDonut = Math.max(1, stats.totalChecked);
  const pctFine = Math.round((stats.fineRequiredCount / totalForDonut) * 100);
  const pctWaived = Math.round((stats.totalFinesWaived / totalForDonut) * 100);
  const pctNoFine = Math.max(0, 100 - pctFine - pctWaived);

  const circumference = 2 * Math.PI * 52;
  const fineStroke = (stats.fineRequiredCount / totalForDonut) * circumference;
  const waivedStroke = (stats.totalFinesWaived / totalForDonut) * circumference;
  const noFineStroke = (stats.noFineCount / totalForDonut) * circumference;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="text-xs font-medium text-[#FF8C00]">
            Analytics, History & Exportable Reports
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-white sm:text-4xl">
            Library Fines Dashboard
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#BDBDBD]">
            Monitor policy evaluations, waived exemptions, triggered propositions, and
            export printable fine reports stored locally in your browser.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('checker')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF8C00] px-4 py-2 text-xs font-bold text-[#0B0B0B] hover:bg-[#ff9e26] whitespace-nowrap shrink-0"
          >
            New Policy Check
          </button>
          <button
            type="button"
            onClick={handleExportAllCsv}
            disabled={filteredHistory.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#171717] px-3.5 py-2 text-xs font-semibold text-white hover:border-[#FF8C00] hover:text-[#FF8C00] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Download CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#171717] px-3.5 py-2 text-xs font-semibold text-white hover:border-[#FF8C00] hover:text-[#FF8C00] whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Summary
          </button>
        </div>
      </div>

      {/* KPI Statistic Cards */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
          <div className="text-xs font-medium text-[#BDBDBD]">
            Total Books Checked
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-white tabular-nums">
            {stats.totalChecked}
          </div>
          <div className="mt-1.5 text-xs text-[#BDBDBD]">
            Policy evaluations recorded
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
          <div className="text-xs font-medium text-[#BDBDBD]">
            Total Fines Applicable
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-red-400 tabular-nums">
            {stats.totalFinesApplicable}
          </div>
          <div className="mt-1.5 text-xs text-[#BDBDBD]">
            Cases where F = P ∨ Q ∨ R is TRUE
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
          <div className="text-xs font-medium text-[#BDBDBD]">
            Total Fines Waived
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-emerald-400 tabular-nums">
            {stats.totalFinesWaived}
          </div>
          <div className="mt-1.5 text-xs text-[#BDBDBD]">
            Exempted via W = T ∧ ¬R
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
          <div className="text-xs font-medium text-[#BDBDBD]">
            Total Fine Amount Calculated
          </div>
          <div className="mt-2 font-mono text-3xl font-bold text-[#FF8C00] tabular-nums">
            {formatINR(stats.totalFineAmount)}
          </div>
          <div className="mt-1.5 text-xs text-[#BDBDBD]">
            Net payable across all checks
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Outcome Distribution Donut Chart */}
        <div className="rounded-2xl border border-white/10 bg-[#171717] p-6 lg:col-span-5">
          <h2 className="font-display text-base font-bold text-white">
            Policy Outcome Breakdown
          </h2>
          <p className="mt-1 text-xs text-[#BDBDBD]">
            Distribution of final decisions across checked books
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-8">
            <div className="relative h-36 w-36 shrink-0">
              <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r="52"
                  fill="none"
                  stroke="#0B0B0B"
                  strokeWidth="16"
                />
                {stats.totalChecked > 0 && (
                  <>
                    <circle
                      cx="70"
                      cy="70"
                      r="52"
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth="16"
                      strokeDasharray={`${fineStroke} ${circumference}`}
                      strokeDashoffset="0"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r="52"
                      fill="none"
                      stroke="#22C55E"
                      strokeWidth="16"
                      strokeDasharray={`${waivedStroke} ${circumference}`}
                      strokeDashoffset={-fineStroke}
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r="52"
                      fill="none"
                      stroke="#FF8C00"
                      strokeWidth="16"
                      strokeDasharray={`${noFineStroke} ${circumference}`}
                      strokeDashoffset={-(fineStroke + waivedStroke)}
                    />
                  </>
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-2xl font-bold text-white tabular-nums">
                  {stats.totalChecked}
                </span>
                <span className="text-[11px] text-[#BDBDBD]">Checks</span>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-6">
                <span className="flex items-center gap-2 text-white">
                  <span className="h-3 w-3 rounded-sm bg-red-500" />
                  Fine Required (D = T)
                </span>
                <span className="font-mono text-xs text-[#BDBDBD] tabular-nums">
                  {stats.fineRequiredCount} ({pctFine}%)
                </span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className="flex items-center gap-2 text-white">
                  <span className="h-3 w-3 rounded-sm bg-emerald-500" />
                  Waived (W = T)
                </span>
                <span className="font-mono text-xs text-[#BDBDBD] tabular-nums">
                  {stats.totalFinesWaived} ({pctWaived}%)
                </span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className="flex items-center gap-2 text-white">
                  <span className="h-3 w-3 rounded-sm bg-[#FF8C00]" />
                  No Fine (F = F)
                </span>
                <span className="font-mono text-xs text-[#BDBDBD] tabular-nums">
                  {stats.noFineCount} ({stats.totalChecked ? pctNoFine : 0}%)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Proposition Trigger Frequency Bar Chart */}
        <div className="rounded-2xl border border-white/10 bg-[#171717] p-6 lg:col-span-7">
          <h2 className="font-display text-base font-bold text-white">
            Triggered Propositions Frequency
          </h2>
          <p className="mt-1 text-xs text-[#BDBDBD]">
            How often each boolean condition evaluated to TRUE
          </p>

          <div className="mt-6 space-y-4">
            {[
              {
                label: 'P — Late Return After Due Date',
                count: stats.triggerCounts.late,
                color: 'bg-[#FF8C00]',
              },
              {
                label: 'Q — Book Damaged',
                count: stats.triggerCounts.damaged,
                color: 'bg-red-500',
              },
              {
                label: 'R — Book Lost',
                count: stats.triggerCounts.lost,
                color: 'bg-red-600',
              },
              {
                label: 'C = S ∧ P — Special Category Late',
                count: stats.triggerCounts.specialLate,
                color: 'bg-amber-400',
              },
              {
                label: 'T — Exemption Claimed',
                count: stats.triggerCounts.exempted,
                color: 'bg-emerald-500',
              },
            ].map((bar) => {
              const widthPct =
                stats.totalChecked === 0
                  ? 0
                  : Math.round((bar.count / maxTrigger) * 100);
              return (
                <div key={bar.label}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-white">{bar.label}</span>
                    <span className="font-mono text-[#BDBDBD] tabular-nums">
                      {bar.count} record{bar.count === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#0B0B0B]">
                    <div
                      className={`h-full rounded-full ${bar.color} transition-all duration-300`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* History & Reports Table */}
      <section className="mt-8 rounded-2xl border border-white/10 bg-[#171717] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Policy Checking History & Fine Reports
            </h2>
            <p className="mt-0.5 text-xs text-[#BDBDBD]">
              Search, filter, inspect, or print detailed fine assessment records.
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={restoreSampleHistory}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0B0B0B] px-3 py-2 text-xs font-medium text-[#BDBDBD] hover:border-[#FF8C00] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restore Samples
            </button>

            {history.length > 0 && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-[#0B0B0B] px-3 py-2 text-xs font-medium text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear History
              </button>
            )}

            {confirmClear && (
              <div className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs">
                <span className="text-red-200">Clear all records?</span>
                <button
                  type="button"
                  onClick={() => {
                    clearHistory();
                    setConfirmClear(false);
                  }}
                  className="font-bold text-red-400 hover:underline"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="text-[#BDBDBD] hover:text-white"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="no-print mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#BDBDBD]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student, ID, or book..."
              aria-label="Search policy check history"
              className="w-full rounded-lg border border-white/15 bg-[#0B0B0B] py-2 pl-9 pr-3 text-sm text-white placeholder-[#737373] focus:border-[#FF8C00] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#0B0B0B] p-1">
            {(
              [
                { id: 'ALL', label: 'All' },
                { id: 'FINE_REQUIRED', label: 'Fine Required' },
                { id: 'WAIVED', label: 'Waived' },
                { id: 'NO_FINE', label: 'No Fine' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === tab.id
                    ? 'bg-[#FF8C00] text-[#0B0B0B]'
                    : 'text-[#BDBDBD] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table or Empty State */}
        {filteredHistory.length === 0 ? (
          <div className="mt-6 rounded-xl border border-white/10 bg-[#0B0B0B] p-10 text-center">
            <FileText className="mx-auto h-10 w-10 text-[#BDBDBD]" />
            <p className="mt-3 text-sm font-semibold text-white">
              No matching policy checks found
            </p>
            <p className="mt-1 text-xs text-[#BDBDBD]">
              Run a new evaluation in the Policy Checker or restore sample records.
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate('checker')}
                className="rounded-lg bg-[#FF8C00] px-4 py-2 text-xs font-bold text-[#0B0B0B]"
              >
                Open Policy Checker
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs text-[#BDBDBD]">
                  <th className="py-3 pr-4 font-semibold">Student</th>
                  <th className="px-4 py-3 font-semibold">Book Details</th>
                  <th className="px-4 py-3 font-semibold">Logic State</th>
                  <th className="px-4 py-3 font-semibold">Policy Result</th>
                  <th className="px-4 py-3 text-right font-semibold">Fine</th>
                  <th className="px-4 py-3 font-semibold">Date Checked</th>
                  <th className="no-print py-3 pl-4 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredHistory.map((item) => {
                  const isFine = item.status === 'FINE_REQUIRED';
                  const isWaived = item.status === 'WAIVED';
                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="py-3.5 pr-4">
                        <div className="font-medium text-white">
                          {item.studentName}
                        </div>
                        <div className="font-mono text-xs text-[#BDBDBD]">
                          {item.studentId} · {item.membershipType}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="max-w-[230px] truncate font-medium text-white">
                          {item.bookName}
                        </div>
                        <div className="font-mono text-xs text-[#BDBDBD]">
                          {item.bookId} · {item.bookCategory} ({item.overdueDays}d late)
                        </div>
                      </td>

                      <td className="px-4 py-3.5 font-mono text-xs">
                        <div className="flex items-center gap-1.5">
                          {(['P', 'Q', 'R', 'S', 'T'] as const).map((sym) => (
                            <span
                              key={sym}
                              className={
                                item.inputs[sym]
                                  ? 'font-bold text-[#FF8C00]'
                                  : 'text-[#737373]'
                              }
                            >
                              {sym}:{item.inputs[sym] ? 'T' : 'F'}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                            isFine
                              ? 'text-red-400'
                              : isWaived
                                ? 'text-emerald-400'
                                : 'text-emerald-400'
                          }`}
                        >
                          {isFine ? (
                            <XCircle className="h-3.5 w-3.5 shrink-0" />
                          ) : isWaived ? (
                            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          )}
                          {item.statusLabel}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-right font-mono font-bold text-white tabular-nums">
                        {formatINR(item.fineResult.netPayable)}
                      </td>

                      <td className="px-4 py-3.5 font-mono text-xs text-[#BDBDBD] tabular-nums">
                        {new Date(item.checkedAt).toLocaleDateString()}
                      </td>

                      <td className="no-print py-3.5 pl-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedRecord(item)}
                            title="View & Print Fine Report"
                            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#0B0B0B] px-2.5 py-1.5 text-xs font-medium text-white hover:border-[#FF8C00] hover:text-[#FF8C00]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Report
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteHistoryRecord(item.id)}
                            aria-label={`Delete record ${item.id}`}
                            className="rounded-lg border border-white/10 bg-[#0B0B0B] p-1.5 text-[#BDBDBD] hover:border-red-500/50 hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ReportModal
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
      />
    </div>
  );
}
