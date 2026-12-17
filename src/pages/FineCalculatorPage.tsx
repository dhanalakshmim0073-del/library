import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Save, Settings2, SlidersHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateLibraryFine, formatINR } from '../logic/fineCalculator';
import { evaluatePropositionalPolicy } from '../logic/propositionalLogic';
import type { FinePolicySettings } from '../types/library';

export function FineCalculatorPage() {
  const { settings, updateSettings, resetSettings, addHistoryRecord, session } =
    useApp();

  const [overdueDays, setOverdueDays] = useState<number>(8);
  const [isDamaged, setIsDamaged] = useState<boolean>(false);
  const [isLost, setIsLost] = useState<boolean>(false);
  const [replacementCharge, setReplacementCharge] = useState<number>(
    settings.defaultReplacementCharge
  );
  const [isSpecialCategory, setIsSpecialCategory] = useState<boolean>(false);
  const [hasExemption, setHasExemption] = useState<boolean>(false);

  // Local editable copy of settings
  const [draftSettings, setDraftSettings] =
    useState<FinePolicySettings>(settings);
  const [showSettings, setShowSettings] = useState<boolean>(false);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  const policyEvaluation = useMemo(
    () =>
      evaluatePropositionalPolicy({
        P: overdueDays > 0,
        Q: isDamaged,
        R: isLost,
        S: isSpecialCategory,
        T: hasExemption,
      }),
    [overdueDays, isDamaged, isLost, isSpecialCategory, hasExemption]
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

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      tier1Days: Math.max(1, draftSettings.tier1Days),
      tier1Rate: Math.max(0, draftSettings.tier1Rate),
      tier2Days: Math.max(1, draftSettings.tier2Days),
      tier2Rate: Math.max(0, draftSettings.tier2Rate),
      tier3Rate: Math.max(0, draftSettings.tier3Rate),
      damagedFee: Math.max(0, draftSettings.damagedFee),
      defaultReplacementCharge: Math.max(
        0,
        draftSettings.defaultReplacementCharge
      ),
      specialCategoryFee: Math.max(0, draftSettings.specialCategoryFee),
      standardLoanDays: Math.max(1, draftSettings.standardLoanDays),
    });
  };

  const handleSaveCalculation = () => {
    const today = new Date().toISOString().split('T')[0];
    const issue = new Date();
    issue.setDate(issue.getDate() - (settings.standardLoanDays + overdueDays));
    addHistoryRecord({
      id: `CALC-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      checkedAt: new Date().toISOString(),
      studentId: session?.studentId || 'CALC-QUICK',
      studentName: session?.fullName || 'Quick Fine Calculation',
      bookId: isSpecialCategory ? 'BK-SPEC-01' : 'BK-CALC-01',
      bookName: 'Calculator Simulation Entry',
      issueDate: issue.toISOString().split('T')[0],
      returnDate: today,
      overdueDays,
      membershipType: 'Student',
      bookCategory: isSpecialCategory ? 'Reference' : 'General Circulation',
      replacementCharge: isLost ? replacementCharge : 0,
      exemptionReason: hasExemption ? 'Calculator Waiver Toggle' : '',
      inputs: policyEvaluation.inputs,
      outputs: policyEvaluation.outputs,
      status: policyEvaluation.status,
      statusLabel: policyEvaluation.statusLabel,
      fineResult,
      explanation: policyEvaluation.explanation,
      triggeredConditions: policyEvaluation.triggeredConditions,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="text-xs font-medium text-[#FF8C00]">
            Tiered Indian Rupee (₹) Fee Engine
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-white sm:text-4xl">
            Library Fine Calculator
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#BDBDBD]">
            Calculate exact overdue slabs, damage surcharges, and replacement charges.
            Customize all rates below in Policy Settings.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowSettings((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#171717] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#FF8C00] hover:text-[#FF8C00] whitespace-nowrap shrink-0"
        >
          <Settings2 className="h-4 w-4 text-[#FF8C00]" />
          {showSettings ? 'Hide Policy Settings' : 'Configure Policy Rates'}
        </button>
      </div>

      {/* Policy Settings Collapsible Panel */}
      {showSettings && (
        <form
          onSubmit={handleSaveSettings}
          className="mt-6 rounded-2xl border border-[#FF8C00]/40 bg-[#171717] p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#FF8C00]" />
              <h2 className="font-display text-base font-bold text-white">
                Configurable Fine Rate Settings
              </h2>
            </div>
            <button
              type="button"
              onClick={resetSettings}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#BDBDBD] hover:text-[#FF8C00]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restore Defaults
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs text-[#BDBDBD]">
                Tier 1 Threshold (Days)
              </label>
              <input
                type="number"
                min={1}
                value={draftSettings.tier1Days}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    tier1Days: Number(e.target.value) || 1,
                  })
                }
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3 py-2 text-sm font-mono text-white tabular-nums focus:border-[#FF8C00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-[#BDBDBD]">
                Tier 1 Rate (₹ / day)
              </label>
              <input
                type="number"
                min={0}
                value={draftSettings.tier1Rate}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    tier1Rate: Number(e.target.value) || 0,
                  })
                }
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3 py-2 text-sm font-mono text-white tabular-nums focus:border-[#FF8C00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-[#BDBDBD]">
                Tier 2 Span (Next N Days)
              </label>
              <input
                type="number"
                min={1}
                value={draftSettings.tier2Days}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    tier2Days: Number(e.target.value) || 1,
                  })
                }
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3 py-2 text-sm font-mono text-white tabular-nums focus:border-[#FF8C00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-[#BDBDBD]">
                Tier 2 Rate (₹ / day)
              </label>
              <input
                type="number"
                min={0}
                value={draftSettings.tier2Rate}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    tier2Rate: Number(e.target.value) || 0,
                  })
                }
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3 py-2 text-sm font-mono text-white tabular-nums focus:border-[#FF8C00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-[#BDBDBD]">
                Tier 3 Rate (₹ / additional day)
              </label>
              <input
                type="number"
                min={0}
                value={draftSettings.tier3Rate}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    tier3Rate: Number(e.target.value) || 0,
                  })
                }
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3 py-2 text-sm font-mono text-white tabular-nums focus:border-[#FF8C00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-[#BDBDBD]">
                Damaged Book Fee (₹)
              </label>
              <input
                type="number"
                min={0}
                value={draftSettings.damagedFee}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    damagedFee: Number(e.target.value) || 0,
                  })
                }
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3 py-2 text-sm font-mono text-white tabular-nums focus:border-[#FF8C00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-[#BDBDBD]">
                Special Category Late Fee (₹)
              </label>
              <input
                type="number"
                min={0}
                value={draftSettings.specialCategoryFee}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    specialCategoryFee: Number(e.target.value) || 0,
                  })
                }
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3 py-2 text-sm font-mono text-white tabular-nums focus:border-[#FF8C00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-[#BDBDBD]">
                Default Replacement Charge (₹)
              </label>
              <input
                type="number"
                min={0}
                value={draftSettings.defaultReplacementCharge}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    defaultReplacementCharge: Number(e.target.value) || 0,
                  })
                }
                className="mt-1 w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-3 py-2 text-sm font-mono text-white tabular-nums focus:border-[#FF8C00] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-[#FF8C00] px-5 py-2.5 text-xs font-bold text-[#0B0B0B] hover:bg-[#ff9e26]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Policy Rates
            </button>
          </div>
        </form>
      )}

      {/* Calculator Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Controls */}
        <div className="space-y-6 rounded-2xl border border-white/10 bg-[#171717] p-6 sm:p-8 lg:col-span-5">
          <h2 className="font-display text-lg font-bold text-white">
            Loan & Condition Parameters
          </h2>

          {/* Overdue Days Slider + Number */}
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="calc-overdue"
                className="text-sm font-medium text-white"
              >
                Number of Overdue Days
              </label>
              <span className="font-mono text-sm font-bold text-[#FF8C00] tabular-nums">
                {overdueDays} days
              </span>
            </div>
            <input
              id="calc-overdue-range"
              type="range"
              min={0}
              max={60}
              value={Math.min(60, overdueDays)}
              onChange={(e) => setOverdueDays(Number(e.target.value))}
              className="mt-3 w-full accent-[#FF8C00]"
            />
            <div className="mt-2 flex items-center gap-3">
              <input
                id="calc-overdue"
                type="number"
                min={0}
                max={365}
                value={overdueDays}
                onChange={(e) =>
                  setOverdueDays(Math.max(0, Number(e.target.value) || 0))
                }
                className="w-28 rounded-lg border border-white/15 bg-[#0B0B0B] px-3 py-2 text-sm font-mono text-white tabular-nums focus:border-[#FF8C00] focus:outline-none"
              />
              <span className="text-xs text-[#BDBDBD]">
                Enter exact overdue days (0–365)
              </span>
            </div>
          </div>

          {/* Toggle switches */}
          <div className="space-y-3 border-t border-white/10 pt-5">
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#0B0B0B] p-3.5">
              <div>
                <div className="text-sm font-medium text-white">Damaged Book (Q)</div>
                <div className="text-xs text-[#BDBDBD]">
                  Additional {formatINR(settings.damagedFee)}
                </div>
              </div>
              <input
                type="checkbox"
                checked={isDamaged}
                onChange={(e) => setIsDamaged(e.target.checked)}
                className="h-5 w-5 accent-[#FF8C00]"
              />
            </label>

            <div className="rounded-xl border border-white/10 bg-[#0B0B0B] p-3.5">
              <label className="flex cursor-pointer items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-white">Lost Book (R)</div>
                  <div className="text-xs text-[#BDBDBD]">
                    Library replacement valuation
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
                  <label className="block text-xs text-[#BDBDBD]">
                    Replacement Charge (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={replacementCharge}
                    onChange={(e) =>
                      setReplacementCharge(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#171717] px-3 py-2 text-sm font-mono text-white tabular-nums focus:border-[#FF8C00] focus:outline-none"
                  />
                </div>
              )}
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#0B0B0B] p-3.5">
              <div>
                <div className="text-sm font-medium text-white">
                  Special Category Volume (S)
                </div>
                <div className="text-xs text-[#BDBDBD]">
                  Adds {formatINR(settings.specialCategoryFee)} if overdue (S ∧ P)
                </div>
              </div>
              <input
                type="checkbox"
                checked={isSpecialCategory}
                onChange={(e) => setIsSpecialCategory(e.target.checked)}
                className="h-5 w-5 accent-[#FF8C00]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#0B0B0B] p-3.5">
              <div>
                <div className="text-sm font-medium text-white">
                  Valid Exemption (T)
                </div>
                <div className="text-xs text-[#BDBDBD]">
                  Waives fine unless book is lost (W = T ∧ ¬R)
                </div>
              </div>
              <input
                type="checkbox"
                checked={hasExemption}
                onChange={(e) => setHasExemption(e.target.checked)}
                className="h-5 w-5 accent-[#FF8C00]"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={handleSaveCalculation}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#FF8C00] px-5 py-3 text-sm font-bold text-[#0B0B0B] hover:bg-[#ff9e26]"
          >
            <Save className="h-4 w-4" />
            Save Calculation to History
          </button>
        </div>

        {/* Right: Detailed Breakdown & Rate Schedule */}
        <div className="space-y-6 lg:col-span-7">
          {/* Total Summary */}
          <div className="rounded-2xl border border-white/10 bg-[#171717] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <div className="text-xs font-mono text-[#FF8C00]">
                  Total Payable in Indian Rupees (INR)
                </div>
                <div className="mt-1 font-mono text-4xl font-bold text-white tabular-nums">
                  {formatINR(fineResult.netPayable)}
                </div>
              </div>
              <div className="text-right text-xs text-[#BDBDBD] font-mono tabular-nums space-y-1">
                <div>
                  Overdue Days: <span className="text-white">{overdueDays}</span>
                </div>
                <div>
                  Gross Charges:{' '}
                  <span className="text-white">{formatINR(fineResult.grossTotal)}</span>
                </div>
                <div>
                  Waiver Applied:{' '}
                  <span className="text-emerald-400">
                    -{formatINR(fineResult.waivedAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Line-item breakdown */}
            <div className="mt-5">
              <h3 className="text-xs font-semibold text-[#BDBDBD]">
                Itemized Fee Breakdown
              </h3>
              {fineResult.breakdown.length === 0 ? (
                <div className="mt-3 rounded-xl border border-white/10 bg-[#0B0B0B] p-4 text-sm text-[#BDBDBD]">
                  ₹0 total fine. Increase overdue days or toggle damage/lost options to
                  preview tiered calculation.
                </div>
              ) : (
                <div className="mt-3 divide-y divide-white/10 rounded-xl border border-white/10 bg-[#0B0B0B] px-4">
                  {fineResult.breakdown.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-4 py-3 text-sm"
                    >
                      <div>
                        <div className="font-medium text-white">{item.label}</div>
                        <div className="text-xs text-[#BDBDBD]">{item.detail}</div>
                      </div>
                      <div
                        className={`font-mono font-bold tabular-nums ${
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
            </div>
          </div>

          {/* Active Policy Rate Schedule Reference */}
          <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
            <h3 className="font-display text-base font-bold text-white">
              Active Policy Rate Schedule
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-[#0B0B0B] p-3.5">
                <div className="text-xs text-[#BDBDBD]">
                  First {settings.tier1Days} overdue days
                </div>
                <div className="mt-1 font-mono text-base font-bold text-white tabular-nums">
                  {formatINR(settings.tier1Rate)} / day
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0B0B0B] p-3.5">
                <div className="text-xs text-[#BDBDBD]">
                  Next {settings.tier2Days} overdue days
                </div>
                <div className="mt-1 font-mono text-base font-bold text-white tabular-nums">
                  {formatINR(settings.tier2Rate)} / day
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0B0B0B] p-3.5">
                <div className="text-xs text-[#BDBDBD]">
                  More than {settings.tier1Days + settings.tier2Days} overdue days
                </div>
                <div className="mt-1 font-mono text-base font-bold text-[#FF8C00] tabular-nums">
                  {formatINR(settings.tier3Rate)} / additional day
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0B0B0B] p-3.5">
                <div className="text-xs text-[#BDBDBD]">
                  Damaged / Special Late Fee
                </div>
                <div className="mt-1 font-mono text-base font-bold text-white tabular-nums">
                  {formatINR(settings.damagedFee)} / {formatINR(settings.specialCategoryFee)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
