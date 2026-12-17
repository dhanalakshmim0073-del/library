import { CheckCircle2, Download, Printer, ShieldCheck, X, XCircle } from 'lucide-react';
import { formatINR } from '../logic/fineCalculator';
import type { PolicyCheckRecord } from '../types/library';

interface ReportModalProps {
  record: PolicyCheckRecord | null;
  onClose: () => void;
}

export function downloadRecordReport(record: PolicyCheckRecord) {
  const lines = [
    '============================================================',
    'LIBRARY FINES POLICY CHECKER - OFFICIAL AUDIT REPORT',
    '============================================================',
    `Check ID       : ${record.id}`,
    `Checked Date   : ${new Date(record.checkedAt).toLocaleString()}`,
    `Student ID     : ${record.studentId}`,
    `Student Name   : ${record.studentName}`,
    `Membership     : ${record.membershipType}`,
    '------------------------------------------------------------',
    `Book ID        : ${record.bookId}`,
    `Book Title     : ${record.bookName}`,
    `Book Category  : ${record.bookCategory}`,
    `Issue Date     : ${record.issueDate}`,
    `Return Date    : ${record.returnDate}`,
    `Overdue Days   : ${record.overdueDays}`,
    '------------------------------------------------------------',
    'PROPOSITIONAL LOGIC VARIABLES:',
    `  P (Late Return)      = ${record.inputs.P}`,
    `  Q (Book Damaged)     = ${record.inputs.Q}`,
    `  R (Book Lost)        = ${record.inputs.R}`,
    `  S (Special Category) = ${record.inputs.S}`,
    `  T (Valid Exemption)  = ${record.inputs.T}`,
    '',
    'EVALUATED EXPRESSIONS:',
    `  F = P || Q || R  => ${record.outputs.F}`,
    `  W = T && !R      => ${record.outputs.W}`,
    `  D = F && !W      => ${record.outputs.D}`,
    `  C = S && P       => ${record.outputs.C}`,
    '------------------------------------------------------------',
    `POLICY RESULT  : ${record.statusLabel}`,
    `EXPLANATION    : ${record.explanation}`,
    '------------------------------------------------------------',
    'FINE BREAKDOWN:',
    ...record.fineResult.breakdown.map(
      (b) => `  - ${b.label} (${b.detail}): ${formatINR(b.amount)}`
    ),
    `GROSS FINE     : ${formatINR(record.fineResult.grossTotal)}`,
    `WAIVED AMOUNT  : ${formatINR(record.fineResult.waivedAmount)}`,
    `TOTAL PAYABLE  : ${formatINR(record.fineResult.netPayable)}`,
    '============================================================',
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `fine-report-${record.id}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function ReportModal({ record, onClose }: ReportModalProps) {
  if (!record) return null;

  const isFineRequired = record.status === 'FINE_REQUIRED';
  const isWaived = record.status === 'WAIVED';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="print-surface max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#171717] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-xs font-mono text-[#FF8C00]">
              Record {record.id} · {new Date(record.checkedAt).toLocaleString()}
            </p>
            <h2
              id="report-modal-title"
              className="mt-1 font-display text-xl font-bold text-white"
            >
              Library Fine Policy Report
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report modal"
            className="no-print rounded-lg border border-white/10 p-2 text-[#BDBDBD] hover:border-[#FF8C00] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Status Banner */}
        <div
          className={`mt-5 flex items-center justify-between rounded-xl border p-4 ${
            isFineRequired
              ? 'border-red-500/40 bg-red-500/10 text-red-200'
              : isWaived
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
          }`}
        >
          <div className="flex items-center gap-3">
            {isFineRequired ? (
              <XCircle className="h-5 w-5 shrink-0 text-red-400" />
            ) : isWaived ? (
              <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" />
            ) : (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
            )}
            <div>
              <div className="text-sm font-semibold">{record.statusLabel}</div>
              <div className="text-xs opacity-80">
                {record.studentName} ({record.studentId}) · {record.membershipType}
              </div>
            </div>
          </div>
          <div className="text-right font-mono tabular-nums">
            <div className="text-xs opacity-75">Total Payable</div>
            <div className="text-xl font-bold text-white">
              {formatINR(record.fineResult.netPayable)}
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-[#0B0B0B] p-4">
            <h3 className="text-xs font-semibold text-[#FF8C00]">Book & Loan Details</h3>
            <dl className="mt-2.5 space-y-1.5 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-[#BDBDBD]">Book Title</dt>
                <dd className="text-right font-medium text-white">{record.bookName}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#BDBDBD]">Book ID</dt>
                <dd className="font-mono text-white">{record.bookId}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#BDBDBD]">Category</dt>
                <dd className="text-white">{record.bookCategory}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#BDBDBD]">Issue / Return</dt>
                <dd className="font-mono text-xs text-white tabular-nums">
                  {record.issueDate} / {record.returnDate}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#BDBDBD]">Overdue Days</dt>
                <dd className="font-mono font-semibold text-white tabular-nums">
                  {record.overdueDays} days
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0B0B0B] p-4">
            <h3 className="text-xs font-semibold text-[#FF8C00]">
              Propositional Logic Trace
            </h3>
            <div className="mt-2.5 grid grid-cols-5 gap-1.5 text-center font-mono text-xs">
              {(['P', 'Q', 'R', 'S', 'T'] as const).map((sym) => (
                <div
                  key={sym}
                  className={`rounded-lg border py-1.5 ${
                    record.inputs[sym]
                      ? 'border-[#FF8C00]/50 bg-[#FF8C00]/15 text-[#FF8C00]'
                      : 'border-white/10 bg-[#171717] text-[#BDBDBD]'
                  }`}
                >
                  <div className="font-bold">{sym}</div>
                  <div>{record.inputs[sym] ? 'T' : 'F'}</div>
                </div>
              ))}
            </div>
            <div className="mt-3 space-y-1 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-[#BDBDBD]">F = P ∨ Q ∨ R</span>
                <span className={record.outputs.F ? 'text-red-400' : 'text-emerald-400'}>
                  {record.outputs.F ? 'TRUE' : 'FALSE'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#BDBDBD]">W = T ∧ ¬R</span>
                <span className={record.outputs.W ? 'text-emerald-400' : 'text-[#BDBDBD]'}>
                  {record.outputs.W ? 'TRUE' : 'FALSE'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#BDBDBD]">D = F ∧ ¬W</span>
                <span className={record.outputs.D ? 'text-red-400' : 'text-emerald-400'}>
                  {record.outputs.D ? 'TRUE' : 'FALSE'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#BDBDBD]">C = S ∧ P</span>
                <span className={record.outputs.C ? 'text-[#FF8C00]' : 'text-[#BDBDBD]'}>
                  {record.outputs.C ? 'TRUE' : 'FALSE'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Fine Breakdown */}
        <div className="mt-5 rounded-xl border border-white/10 bg-[#0B0B0B] p-4">
          <h3 className="text-xs font-semibold text-[#FF8C00]">Fine Breakdown</h3>
          {record.fineResult.breakdown.length === 0 ? (
            <p className="mt-2 text-sm text-[#BDBDBD]">No fine charges incurred.</p>
          ) : (
            <div className="mt-2.5 divide-y divide-white/10">
              {record.fineResult.breakdown.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between py-2 text-sm">
                  <div>
                    <div className="font-medium text-white">{item.label}</div>
                    <div className="text-xs text-[#BDBDBD]">{item.detail}</div>
                  </div>
                  <div
                    className={`font-mono font-semibold tabular-nums ${
                      item.type === 'waiver' ? 'text-emerald-400' : 'text-white'
                    }`}
                  >
                    {item.amount < 0
                      ? `-${formatINR(Math.abs(item.amount))}`
                      : formatINR(item.amount)}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
            <span className="text-sm font-semibold text-white">Net Payable Amount</span>
            <span className="font-mono text-lg font-bold text-[#FF8C00] tabular-nums">
              {formatINR(record.fineResult.netPayable)}
            </span>
          </div>
        </div>

        {/* Explanation */}
        <div className="mt-4 rounded-xl border border-white/10 bg-[#0B0B0B] p-4">
          <h3 className="text-xs font-semibold text-[#FF8C00]">Policy Justification</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#BDBDBD]">
            {record.explanation}
          </p>
        </div>

        {/* Actions */}
        <div className="no-print mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => downloadRecordReport(record)}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#0B0B0B] px-4 py-2 text-sm font-medium text-white transition-colors hover:border-[#FF8C00] hover:text-[#FF8C00]"
          >
            <Download className="h-4 w-4" />
            Download Report (.txt)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#FF8C00] px-4 py-2 text-sm font-semibold text-[#0B0B0B] transition-colors hover:bg-[#ff9e26]"
          >
            <Printer className="h-4 w-4" />
            Print Fine Report
          </button>
        </div>
      </div>
    </div>
  );
}
