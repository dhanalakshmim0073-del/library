import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Printer,
  RotateCcw,
  Save,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { ReportModal } from '../components/ReportModal';
import { useApp } from '../context/AppContext';
import {
  calculateLibraryFine,
  calculateOverdueDaysFromDates,
  formatINR,
} from '../logic/fineCalculator';
import {
  evaluatePropositionalPolicy,
  PROPOSITION_DESCRIPTIONS,
} from '../logic/propositionalLogic';
import type {
  BookCategory,
  MembershipType,
  PolicyCheckRecord,
  PropositionalInputs,
} from '../types/library';

const BOOK_CATEGORIES: BookCategory[] = [
  'General Circulation',
  'Textbooks',
  'Reference',
  'Rare Archive',
  'Course Reserve',
];

const SPECIAL_CATEGORIES: BookCategory[] = [
  'Reference',
  'Rare Archive',
  'Course Reserve',
];

function getDefaultDates() {
  const today = new Date();
  const ret = today.toISOString().split('T')[0];
  const issue = new Date(today);
  issue.setDate(issue.getDate() - 19); // 5 days overdue by default on 14-day loan
  return {
    issueDate: issue.toISOString().split('T')[0],
    returnDate: ret,
  };
}

export function PolicyCheckerPage() {
  const {
    settings,
    addHistoryRecord,
    checkerPrefill,
    clearCheckerPrefill,
    session,
    notify,
  } = useApp();

  const initialDates = useMemo(() => getDefaultDates(), []);

  const [studentId, setStudentId] = useState(
    session?.studentId || 'STU-2026-0412'
  );
  const [studentName, setStudentName] = useState(
    session?.fullName || 'Aarav Sharma'
  );
  const [bookId, setBookId] = useState('BK-CS-302');
  const [bookName, setBookName] = useState(
    'Discrete Mathematics and Its Applications'
  );
  const [issueDate, setIssueDate] = useState(initialDates.issueDate);
  const [returnDate, setReturnDate] = useState(initialDates.returnDate);
  const [overdueDays, setOverdueDays] = useState<number>(5);
  const [membershipType, setMembershipType] =
    useState<MembershipType>('Student');
  const [bookCategory, setBookCategory] =
    useState<BookCategory>('Textbooks');

  const [isDamaged, setIsDamaged] = useState(false);
  const [isLost, setIsLost] = useState(false);
  const [replacementCharge, setReplacementCharge] = useState<number>(
    settings.defaultReplacementCharge
  );
  const [isSpecialOverride, setIsSpecialOverride] = useState<boolean>(false);
  const [hasExemption, setHasExemption] = useState(false);
  const [exemptionReason, setExemptionReason] = useState(
    'Faculty Research Privilege'
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedModalRecord, setSavedModalRecord] =
    useState<PolicyCheckRecord | null>(null);

  // Handle incoming preset from Policy Rules page
  useEffect(() => {
    if (!checkerPrefill) return;
    if (checkerPrefill.studentId !== undefined)
      setStudentId(checkerPrefill.studentId);
    if (checkerPrefill.studentName !== undefined)
      setStudentName(checkerPrefill.studentName);
    if (checkerPrefill.bookId !== undefined) setBookId(checkerPrefill.bookId);
    if (checkerPrefill.bookName !== undefined)
      setBookName(checkerPrefill.bookName);
    if (checkerPrefill.membershipType !== undefined)
      setMembershipType(checkerPrefill.membershipType);
    if (checkerPrefill.bookCategory !== undefined) {
      setBookCategory(checkerPrefill.bookCategory);
      setIsSpecialOverride(
        SPECIAL_CATEGORIES.includes(checkerPrefill.bookCategory)
      );
    }
    if (checkerPrefill.overdueDays !== undefined) {
      const days = checkerPrefill.overdueDays;
      setOverdueDays(days);
      const ret = new Date();
      const iss = new Date(ret);
      iss.setDate(iss.getDate() - (settings.standardLoanDays + days));
      setIssueDate(iss.toISOString().split('T')[0]);
      setReturnDate(ret.toISOString().split('T')[0]);
    }
    if (checkerPrefill.isDamaged !== undefined)
      setIsDamaged(checkerPrefill.isDamaged);
    if (checkerPrefill.isLost !== undefined) setIsLost(checkerPrefill.isLost);
    if (checkerPrefill.hasExemption !== undefined)
      setHasExemption(checkerPrefill.hasExemption);
    if (checkerPrefill.exemptionReason !== undefined)
      setExemptionReason(checkerPrefill.exemptionReason);
    if (checkerPrefill.replacementCharge !== undefined)
      setReplacementCharge(checkerPrefill.replacementCharge);

    clearCheckerPrefill();
  }, [checkerPrefill, clearCheckerPrefill, settings.standardLoanDays]);

  const handleDateChange = (nextIssue: string, nextReturn: string) => {
    setIssueDate(nextIssue);
    setReturnDate(nextReturn);
    const { overdueDays: computed } = calculateOverdueDaysFromDates(
      nextIssue,
      nextReturn,
      settings.standardLoanDays
    );
    setOverdueDays(computed);
  };

  const handleCategoryChange = (nextCat: BookCategory) => {
    setBookCategory(nextCat);
    setIsSpecialOverride(SPECIAL_CATEGORIES.includes(nextCat));
  };

  // Real-time propositional variables
  const inputs: PropositionalInputs = {
    P: overdueDays > 0,
    Q: isDamaged,
    R: isLost,
    S: isSpecialOverride,
    T: hasExemption,
  };

  const policyEvaluation = useMemo(
    () => evaluatePropositionalPolicy(inputs),
    [inputs.P, inputs.Q, inputs.R, inputs.S, inputs.T]
  );

  const fineResult = useMemo(
    () =>
      calculateLibraryFine({
        overdueDays,
        isDamaged,
        isLost,
        replacementCharge,
        outputs: policyEvaluation.outputs,
        settings,
      }),
    [
      overdueDays,
      isDamaged,
      isLost,
      replacementCharge,
      policyEvaluation.outputs,
      settings,
    ]
  );

  const validateForm = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!studentId.trim()) nextErrors.studentId = 'Student ID is required.';
    if (!studentName.trim())
      nextErrors.studentName = 'Student Name is required.';
    if (!bookId.trim()) nextErrors.bookId = 'Book ID is required.';
    if (!bookName.trim()) nextErrors.bookName = 'Book Name is required.';
    if (!issueDate) nextErrors.issueDate = 'Issue Date is required.';
    if (!returnDate) nextErrors.returnDate = 'Return Date is required.';
    if (issueDate && returnDate && returnDate < issueDate) {
      nextErrors.returnDate = 'Return Date cannot be earlier than Issue Date.';
    }
    if (overdueDays < 0 || Number.isNaN(overdueDays)) {
      nextErrors.overdueDays = 'Overdue days must be 0 or greater.';
    }
    if (isLost && (replacementCharge <= 0 || Number.isNaN(replacementCharge))) {
      nextErrors.replacementCharge =
        'Enter a valid positive replacement charge for a lost book.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const buildRecord = (): PolicyCheckRecord => ({
    id: `CHK-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
    checkedAt: new Date().toISOString(),
    studentId: studentId.trim().toUpperCase(),
    studentName: studentName.trim(),
    bookId: bookId.trim().toUpperCase(),
    bookName: bookName.trim(),
    issueDate,
    returnDate,
    overdueDays: Math.max(0, overdueDays),
    membershipType,
    bookCategory,
    replacementCharge: isLost ? replacementCharge : 0,
    exemptionReason: hasExemption ? exemptionReason : '',
    inputs,
    outputs: policyEvaluation.outputs,
    status: policyEvaluation.status,
    statusLabel: policyEvaluation.statusLabel,
    fineResult,
    explanation: policyEvaluation.explanation,
    triggeredConditions: policyEvaluation.triggeredConditions,
  });

  const handleSaveToHistory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      notify('error', 'Please fix the highlighted form validation errors.');
      return;
    }
    const record = buildRecord();
    addHistoryRecord(record);
  };

  const handleOpenPrintableReport = () => {
    if (!validateForm()) {
      notify('error', 'Please fix form errors before generating a report.');
      return;
    }
    setSavedModalRecord(buildRecord());
  };

  const handleReset = () => {
    setStudentId('');
    setStudentName('');
    setBookId('');
    setBookName('');
    setOverdueDays(0);
    setMembershipType('Student');
    setBookCategory('General Circulation');
    setIsSpecialOverride(false);
    setIsDamaged(false);
    setIsLost(false);
    setHasExemption(false);
    setReplacementCharge(settings.defaultReplacementCharge);
    setErrors({});
  };

  const { dueDateStr } = calculateOverdueDaysFromDates(
    issueDate,
    returnDate,
    settings.standardLoanDays
  );

  const isFineRequired = policyEvaluation.status === 'FINE_REQUIRED';
  const isWaived = policyEvaluation.status === 'WAIVED';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="border-b border-white/10 pb-6">
        <p className="text-xs font-medium text-[#FF8C00]">
          Interactive Propositional Logic Evaluation
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold text-white sm:text-4xl">
          Library Fine Policy Checker
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#BDBDBD]">
          Enter borrower and circulation details below. Propositional variables{' '}
          <span className="font-mono text-white">P, Q, R, S, T</span> and logical
          expressions update automatically as you type.
        </p>
      </div>

      {/* Main Two-Column Workbench */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Input Form */}
        <form
          onSubmit={handleSaveToHistory}
          noValidate
          className="space-y-6 rounded-2xl border border-white/10 bg-[#171717] p-6 sm:p-8 lg:col-span-6"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h2 className="font-display text-lg font-bold text-white">
              Borrower & Circulation Details
            </h2>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#BDBDBD] hover:text-[#FF8C00]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Form
            </button>
          </div>

          {/* Student Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pc-student-id"
                className="block text-xs font-medium text-[#BDBDBD]"
              >
                Student / Faculty ID
              </label>
              <input
                id="pc-student-id"
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g. STU-2026-0412"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3.5 py-2.5 text-sm text-white placeholder-[#737373] focus:border-[#FF8C00] focus:outline-none"
              />
              {errors.studentId && (
                <p className="mt-1 text-xs text-red-400">{errors.studentId}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="pc-student-name"
                className="block text-xs font-medium text-[#BDBDBD]"
              >
                Student / Borrower Name
              </label>
              <input
                id="pc-student-name"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Full Name"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3.5 py-2.5 text-sm text-white placeholder-[#737373] focus:border-[#FF8C00] focus:outline-none"
              />
              {errors.studentName && (
                <p className="mt-1 text-xs text-red-400">{errors.studentName}</p>
              )}
            </div>
          </div>

          {/* Book Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pc-book-id"
                className="block text-xs font-medium text-[#BDBDBD]"
              >
                Book ID
              </label>
              <input
                id="pc-book-id"
                type="text"
                value={bookId}
                onChange={(e) => setBookId(e.target.value)}
                placeholder="e.g. BK-CS-302"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3.5 py-2.5 text-sm text-white placeholder-[#737373] focus:border-[#FF8C00] focus:outline-none"
              />
              {errors.bookId && (
                <p className="mt-1 text-xs text-red-400">{errors.bookId}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="pc-book-name"
                className="block text-xs font-medium text-[#BDBDBD]"
              >
                Book Name
              </label>
              <input
                id="pc-book-name"
                type="text"
                value={bookName}
                onChange={(e) => setBookName(e.target.value)}
                placeholder="Book Title"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3.5 py-2.5 text-sm text-white placeholder-[#737373] focus:border-[#FF8C00] focus:outline-none"
              />
              {errors.bookName && (
                <p className="mt-1 text-xs text-red-400">{errors.bookName}</p>
              )}
            </div>
          </div>

          {/* Dates & Overdue */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="pc-issue-date"
                className="block text-xs font-medium text-[#BDBDBD]"
              >
                Book Issue Date
              </label>
              <input
                id="pc-issue-date"
                type="date"
                value={issueDate}
                onChange={(e) => handleDateChange(e.target.value, returnDate)}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3 py-2.5 text-sm text-white font-mono focus:border-[#FF8C00] focus:outline-none"
              />
              {errors.issueDate && (
                <p className="mt-1 text-xs text-red-400">{errors.issueDate}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="pc-return-date"
                className="block text-xs font-medium text-[#BDBDBD]"
              >
                Book Return Date
              </label>
              <input
                id="pc-return-date"
                type="date"
                value={returnDate}
                onChange={(e) => handleDateChange(issueDate, e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3 py-2.5 text-sm text-white font-mono focus:border-[#FF8C00] focus:outline-none"
              />
              {errors.returnDate && (
                <p className="mt-1 text-xs text-red-400">{errors.returnDate}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="pc-overdue-days"
                className="flex items-center justify-between text-xs font-medium text-[#BDBDBD]"
              >
                <span>Overdue Days</span>
                {dueDateStr && (
                  <span
                    title={`Due date calculated as ${settings.standardLoanDays} days from issue (${dueDateStr})`}
                    className="cursor-help text-[11px] text-[#FF8C00]"
                  >
                    Due: {dueDateStr}
                  </span>
                )}
              </label>
              <input
                id="pc-overdue-days"
                type="number"
                min={0}
                max={365}
                value={overdueDays}
                onChange={(e) =>
                  setOverdueDays(Math.max(0, Number(e.target.value) || 0))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3.5 py-2.5 text-sm font-mono text-white tabular-nums focus:border-[#FF8C00] focus:outline-none"
              />
              {errors.overdueDays && (
                <p className="mt-1 text-xs text-red-400">{errors.overdueDays}</p>
              )}
            </div>
          </div>

          {/* Membership & Category */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="block text-xs font-medium text-[#BDBDBD]">
                Membership Type
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-2 rounded-lg border border-white/10 bg-[#0B0B0B] p-1">
                {(['Student', 'Faculty'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setMembershipType(type)}
                    className={`rounded-md py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      membershipType === type
                        ? 'bg-[#FF8C00] text-[#0B0B0B]'
                        : 'text-[#BDBDBD] hover:text-white'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="pc-book-category"
                className="block text-xs font-medium text-[#BDBDBD]"
              >
                Book Category
              </label>
              <select
                id="pc-book-category"
                value={bookCategory}
                onChange={(e) =>
                  handleCategoryChange(e.target.value as BookCategory)
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3.5 py-2.5 text-sm text-white focus:border-[#FF8C00] focus:outline-none"
              >
                {BOOK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                    {SPECIAL_CATEGORIES.includes(cat) ? ' (Special Category)' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Propositional Condition Toggles (Q, R, S, T) */}
          <div className="border-t border-white/10 pt-5">
            <h3 className="text-xs font-semibold text-[#FF8C00]">
              Condition & Exemption Propositions
            </h3>
            <div className="mt-3 space-y-3">
              {/* Q: Damaged */}
              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0B0B0B] p-3.5 hover:border-white/25">
                <div>
                  <div className="text-sm font-medium text-white">
                    <span className="mr-2 font-mono text-[#FF8C00]">Q</span>
                    Book is Damaged
                  </div>
                  <div className="text-xs text-[#BDBDBD]">
                    Adds {formatINR(settings.damagedFee)} repair fee to applicable fines.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={isDamaged}
                  onChange={(e) => setIsDamaged(e.target.checked)}
                  className="h-5 w-5 accent-[#FF8C00]"
                />
              </label>

              {/* R: Lost */}
              <div className="rounded-xl border border-white/10 bg-[#0B0B0B] p-3.5">
                <label className="flex cursor-pointer items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium text-white">
                      <span className="mr-2 font-mono text-[#FF8C00]">R</span>
                      Book is Lost
                    </div>
                    <div className="text-xs text-[#BDBDBD]">
                      Triggers mandatory replacement charge and disables waivers (¬R).
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={isLost}
                    onChange={(e) => setIsLost(e.target.checked)}
                    className="h-5 w-5 accent-[#FF8C00]"
                  />
                </label>

                {isLost && (
                  <div className="mt-3 border-t border-white/10 pt-3">
                    <label
                      htmlFor="pc-replacement-charge"
                      className="block text-xs font-medium text-[#BDBDBD]"
                    >
                      Replacement Charge (₹)
                    </label>
                    <input
                      id="pc-replacement-charge"
                      type="number"
                      min={1}
                      value={replacementCharge}
                      onChange={(e) =>
                        setReplacementCharge(Number(e.target.value) || 0)
                      }
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#171717] px-3 py-2 text-sm font-mono text-white tabular-nums focus:border-[#FF8C00] focus:outline-none"
                    />
                    {errors.replacementCharge && (
                      <p className="mt-1 text-xs text-red-400">
                        {errors.replacementCharge}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* S: Special Category */}
              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0B0B0B] p-3.5 hover:border-white/25">
                <div>
                  <div className="text-sm font-medium text-white">
                    <span className="mr-2 font-mono text-[#FF8C00]">S</span>
                    Book Belongs to Special Category
                  </div>
                  <div className="text-xs text-[#BDBDBD]">
                    Auto-enabled for Reference, Rare Archive, and Course Reserve.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={isSpecialOverride}
                  onChange={(e) => setIsSpecialOverride(e.target.checked)}
                  className="h-5 w-5 accent-[#FF8C00]"
                />
              </label>

              {/* T: Valid Exemption */}
              <div className="rounded-xl border border-white/10 bg-[#0B0B0B] p-3.5">
                <label className="flex cursor-pointer items-center justify-between gap-4">
                  <div className="flex items-start gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 text-sm font-medium text-white">
                        <span className="font-mono text-[#FF8C00]">T</span>
                        <span>User Has a Valid Exemption</span>
                        <span
                          title="Valid exemptions waive overdue and damage fees unless the book is lost (W = T ∧ ¬R)."
                          className="text-[#BDBDBD] hover:text-[#FF8C00]"
                        >
                          <HelpCircle className="h-3.5 w-3.5" />
                        </span>
                      </div>
                      <div className="text-xs text-[#BDBDBD]">
                        Applies waiver rule W = T ∧ ¬R when approved documentation exists.
                      </div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={hasExemption}
                    onChange={(e) => setHasExemption(e.target.checked)}
                    className="h-5 w-5 accent-[#FF8C00]"
                  />
                </label>

                {hasExemption && (
                  <div className="mt-3 border-t border-white/10 pt-3">
                    <label
                      htmlFor="pc-exemption-reason"
                      className="block text-xs font-medium text-[#BDBDBD]"
                    >
                      Exemption Reason
                    </label>
                    <select
                      id="pc-exemption-reason"
                      value={exemptionReason}
                      onChange={(e) => setExemptionReason(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#171717] px-3 py-2 text-sm text-white focus:border-[#FF8C00] focus:outline-none"
                    >
                      <option value="Faculty Research Privilege">
                        Faculty Research Privilege
                      </option>
                      <option value="Verified Medical Emergency">
                        Verified Medical Emergency
                      </option>
                      <option value="Institutional Academic Duty">
                        Institutional Academic Duty
                      </option>
                      <option value="Library System Grace Waiver">
                        Library System Grace Waiver
                      </option>
                    </select>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#FF8C00] px-5 py-3 text-sm font-bold text-[#0B0B0B] transition-colors hover:bg-[#ff9e26] whitespace-nowrap shrink-0"
            >
              <Save className="h-4 w-4" />
              Save Check to History
            </button>
            <button
              type="button"
              onClick={handleOpenPrintableReport}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-[#0B0B0B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-[#FF8C00] hover:text-[#FF8C00] whitespace-nowrap shrink-0"
            >
              <Printer className="h-4 w-4" />
              Print Report
            </button>
          </div>
        </form>

        {/* Right Column: Real-Time Propositional Evaluation & Fine Breakdown */}
        <div className="space-y-6 lg:col-span-6">
          {/* Primary Result Banner */}
          <div
            className={`rounded-2xl border p-6 ${
              isFineRequired
                ? 'border-red-500/40 bg-[#171717]'
                : 'border-emerald-500/40 bg-[#171717]'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div
                  className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    isFineRequired
                      ? 'bg-red-500/15 text-red-400'
                      : 'bg-emerald-500/15 text-emerald-400'
                  }`}
                >
                  {isFineRequired ? (
                    <XCircle className="h-6 w-6" />
                  ) : isWaived ? (
                    <ShieldCheck className="h-6 w-6" />
                  ) : (
                    <CheckCircle2 className="h-6 w-6" />
                  )}
                </div>
                <div>
                  <div className="text-xs font-mono text-[#BDBDBD]">
                    Final Decision (D = F ∧ ¬W)
                  </div>
                  <h2
                    className={`mt-0.5 font-display text-2xl font-bold ${
                      isFineRequired ? 'text-red-400' : 'text-emerald-400'
                    }`}
                  >
                    {policyEvaluation.statusLabel}
                  </h2>
                  <p className="mt-1 text-xs text-[#BDBDBD]">
                    Fine Applicable (F):{' '}
                    <span className="font-mono font-semibold text-white">
                      {policyEvaluation.outputs.F ? 'TRUE' : 'FALSE'}
                    </span>{' '}
                    · Waiver Active (W):{' '}
                    <span className="font-mono font-semibold text-white">
                      {policyEvaluation.outputs.W ? 'TRUE' : 'FALSE'}
                    </span>
                  </p>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs text-[#BDBDBD]">Net Fine Payable</div>
                <div className="mt-1 font-mono text-3xl font-bold text-white tabular-nums">
                  {formatINR(fineResult.netPayable)}
                </div>
              </div>
            </div>
          </div>

          {/* Truth Assignment Grid */}
          <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
            <h3 className="font-display text-base font-bold text-white">
              Active Propositional Variables
            </h3>
            <div className="mt-4 grid grid-cols-5 gap-2.5">
              {(['P', 'Q', 'R', 'S', 'T'] as const).map((sym) => {
                const active = inputs[sym];
                const meta = PROPOSITION_DESCRIPTIONS[sym];
                return (
                  <div
                    key={sym}
                    title={meta.description}
                    className={`rounded-xl border p-3 text-center transition-colors ${
                      active
                        ? 'border-[#FF8C00]/50 bg-[#FF8C00]/10'
                        : 'border-white/10 bg-[#0B0B0B]'
                    }`}
                  >
                    <div className="font-mono text-sm font-bold text-white">
                      {sym}
                    </div>
                    <div
                      className={`mt-1 font-mono text-xs font-semibold ${
                        active ? 'text-[#FF8C00]' : 'text-[#BDBDBD]'
                      }`}
                    >
                      {active ? 'TRUE' : 'FALSE'}
                    </div>
                    <div className="mt-1 truncate text-[11px] text-[#BDBDBD]">
                      {meta.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Logical Expressions Evaluated */}
          <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
            <h3 className="font-display text-base font-bold text-white">
              Evaluated Logical Expressions
            </h3>
            <div className="mt-4 space-y-3">
              {policyEvaluation.expressions.map((expr) => (
                <div
                  key={expr.id}
                  className="rounded-xl border border-white/10 bg-[#0B0B0B] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-semibold text-white">
                        {expr.name}
                      </span>
                      <span className="ml-2 font-mono text-xs text-[#FF8C00]">
                        {expr.formula}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-xs font-bold ${
                        expr.id === 'W'
                          ? expr.result
                            ? 'text-emerald-400'
                            : 'text-[#BDBDBD]'
                          : expr.result
                            ? expr.id === 'C'
                              ? 'text-[#FF8C00]'
                              : 'text-red-400'
                            : 'text-emerald-400'
                      }`}
                    >
                      {expr.result ? 'TRUE' : 'FALSE'}
                    </span>
                  </div>
                  <div className="mt-1.5 font-mono text-xs text-white/90">
                    {expr.substituted}
                  </div>
                  <p className="mt-1 text-xs text-[#BDBDBD]">{expr.summary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Triggered Conditions & Explanation */}
          <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
            <h3 className="font-display text-base font-bold text-white">
              Triggered Conditions & Policy Explanation
            </h3>
            <ul className="mt-3 space-y-1.5 text-sm">
              {policyEvaluation.triggeredConditions.map((cond, i) => (
                <li key={i} className="flex items-start gap-2 text-white">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF8C00]" />
                  <span>{cond}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-white/10 pt-4 text-sm leading-relaxed text-[#BDBDBD]">
              {policyEvaluation.explanation}
            </p>
          </div>

          {/* Fine Amount Breakdown */}
          <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-white">
                Calculated Fine Breakdown
              </h3>
              <span className="font-mono text-xs text-[#BDBDBD] tabular-nums">
                {overdueDays} overdue days
              </span>
            </div>

            {fineResult.breakdown.length === 0 ? (
              <p className="mt-3 text-sm text-[#BDBDBD]">
                No fine charges triggered under the current parameters.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-white/10">
                {fineResult.breakdown.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-4 py-2.5 text-sm"
                  >
                    <div>
                      <div className="font-medium text-white">{item.label}</div>
                      <div className="text-xs text-[#BDBDBD]">{item.detail}</div>
                    </div>
                    <div
                      className={`font-mono font-semibold tabular-nums ${
                        item.type === 'waiver'
                          ? 'text-emerald-400'
                          : 'text-white'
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

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
              <span className="text-sm font-semibold text-white">
                Final Total Payable
              </span>
              <span className="font-mono text-2xl font-bold text-[#FF8C00] tabular-nums">
                {formatINR(fineResult.netPayable)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <ReportModal
        record={savedModalRecord}
        onClose={() => setSavedModalRecord(null)}
      />
    </div>
  );
}
