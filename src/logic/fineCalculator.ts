import type {
  FineBreakdownItem,
  FineCalculationResult,
  FinePolicySettings,
  PropositionalOutputs,
} from '../types/library';

export const DEFAULT_FINE_SETTINGS: FinePolicySettings = {
  tier1Days: 5,
  tier1Rate: 2,
  tier2Days: 5,
  tier2Rate: 5,
  tier3Rate: 10,
  damagedFee: 100,
  defaultReplacementCharge: 850,
  specialCategoryFee: 50,
  standardLoanDays: 14,
};

export interface FineCalculationInput {
  overdueDays: number;
  isDamaged: boolean;
  isLost: boolean;
  replacementCharge: number;
  outputs: PropositionalOutputs;
  settings: FinePolicySettings;
}

export function calculateOverdueDaysFromDates(
  issueDateStr: string,
  returnDateStr: string,
  standardLoanDays: number
): { dueDateStr: string; overdueDays: number } {
  if (!issueDateStr || !returnDateStr) {
    return { dueDateStr: '', overdueDays: 0 };
  }
  const issue = new Date(issueDateStr + 'T00:00:00');
  const ret = new Date(returnDateStr + 'T00:00:00');
  if (Number.isNaN(issue.getTime()) || Number.isNaN(ret.getTime())) {
    return { dueDateStr: '', overdueDays: 0 };
  }
  const due = new Date(issue);
  due.setDate(due.getDate() + standardLoanDays);
  const dueDateStr = due.toISOString().split('T')[0];

  const diffMs = ret.getTime() - due.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return {
    dueDateStr,
    overdueDays: Math.max(0, diffDays),
  };
}

export function calculateLibraryFine(
  input: FineCalculationInput
): FineCalculationResult {
  const days = Math.max(0, Math.floor(input.overdueDays));
  const { settings, outputs } = input;
  const breakdown: FineBreakdownItem[] = [];

  // Tiered overdue fine calculation
  const t1Days = Math.min(days, settings.tier1Days);
  const remainingAfterT1 = Math.max(0, days - settings.tier1Days);
  const t2Days = Math.min(remainingAfterT1, settings.tier2Days);
  const t3Days = Math.max(0, remainingAfterT1 - settings.tier2Days);

  const t1Amount = t1Days * settings.tier1Rate;
  const t2Amount = t2Days * settings.tier2Rate;
  const t3Amount = t3Days * settings.tier3Rate;
  const overdueCharge = t1Amount + t2Amount + t3Amount;

  if (t1Days > 0) {
    breakdown.push({
      label: `Overdue Tier 1 (Days 1–${settings.tier1Days})`,
      detail: `${t1Days} day${t1Days === 1 ? '' : 's'} × ₹${settings.tier1Rate}/day`,
      amount: t1Amount,
      type: 'charge',
    });
  }
  if (t2Days > 0) {
    breakdown.push({
      label: `Overdue Tier 2 (Days ${settings.tier1Days + 1}–${settings.tier1Days + settings.tier2Days})`,
      detail: `${t2Days} day${t2Days === 1 ? '' : 's'} × ₹${settings.tier2Rate}/day`,
      amount: t2Amount,
      type: 'charge',
    });
  }
  if (t3Days > 0) {
    breakdown.push({
      label: `Overdue Tier 3 (Days > ${settings.tier1Days + settings.tier2Days})`,
      detail: `${t3Days} day${t3Days === 1 ? '' : 's'} × ₹${settings.tier3Rate}/day`,
      amount: t3Amount,
      type: 'charge',
    });
  }

  // Damage surcharge (if damaged and not already declared lost)
  const damageCharge = input.isDamaged ? settings.damagedFee : 0;
  if (damageCharge > 0) {
    breakdown.push({
      label: 'Damaged Book Surcharge (Q = T)',
      detail: 'Library binding & repair assessment fee',
      amount: damageCharge,
      type: 'charge',
    });
  }

  // Lost book replacement charge
  const replacementCharge = input.isLost
    ? Math.max(0, input.replacementCharge)
    : 0;
  if (input.isLost) {
    breakdown.push({
      label: 'Lost Book Replacement Charge (R = T)',
      detail: 'Catalog replacement valuation specified by library',
      amount: replacementCharge,
      type: 'charge',
    });
  }

  // Special Category Overdue Rule (C = S && P)
  const specialCategoryCharge =
    outputs.C && settings.specialCategoryFee > 0 ? settings.specialCategoryFee : 0;
  if (specialCategoryCharge > 0) {
    breakdown.push({
      label: 'Special Category Overdue Fee (C = S ∧ P)',
      detail: 'Reference / Rare / Course Reserve priority penalty',
      amount: specialCategoryCharge,
      type: 'charge',
    });
  }

  const grossTotal =
    overdueCharge + damageCharge + replacementCharge + specialCategoryCharge;

  // Waiver rule: W = T && !R
  const isWaived = outputs.W && outputs.F;
  const waivedAmount = isWaived ? grossTotal : 0;

  if (waivedAmount > 0) {
    breakdown.push({
      label: 'Exemption Waiver Deduction (W = T ∧ ¬R)',
      detail: 'Approved exemption cancels overdue & damage charges',
      amount: -waivedAmount,
      type: 'waiver',
    });
  }

  const netPayable = Math.max(0, grossTotal - waivedAmount);

  return {
    overdueDays: days,
    isDamaged: input.isDamaged,
    isLost: input.isLost,
    isSpecialCategoryOverdue: outputs.C,
    isWaived,
    overdueCharge,
    damageCharge,
    replacementCharge,
    specialCategoryCharge,
    grossTotal,
    waivedAmount,
    netPayable,
    breakdown,
  };
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
