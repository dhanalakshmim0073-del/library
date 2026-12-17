export type PageView =
  | 'home'
  | 'checker'
  | 'calculator'
  | 'truth-table'
  | 'rules'
  | 'dashboard'
  | 'about'
  | 'auth';

export type MembershipType = 'Student' | 'Faculty';

export type BookCategory =
  | 'General Circulation'
  | 'Textbooks'
  | 'Reference'
  | 'Rare Archive'
  | 'Course Reserve';

export interface PropositionalInputs {
  P: boolean; // Book returned after due date
  Q: boolean; // Book is damaged
  R: boolean; // Book is lost
  S: boolean; // Book belongs to a special category
  T: boolean; // User has a valid exemption
}

export interface PropositionalOutputs {
  F: boolean; // Fine Applicable: P || Q || R
  W: boolean; // Fine Waiver: T && !R
  D: boolean; // Fine Payment Required: F && !W
  C: boolean; // Special Category Rule: S && P
}

export interface PolicyEvaluationResult {
  inputs: PropositionalInputs;
  outputs: PropositionalOutputs;
  status: 'NO_FINE' | 'WAIVED' | 'FINE_REQUIRED';
  statusLabel: string;
  triggeredConditions: string[];
  expressions: {
    id: 'F' | 'W' | 'D' | 'C';
    name: string;
    formula: string;
    substituted: string;
    result: boolean;
    summary: string;
  }[];
  explanation: string;
}

export interface FinePolicySettings {
  tier1Days: number;
  tier1Rate: number;
  tier2Days: number;
  tier2Rate: number;
  tier3Rate: number;
  damagedFee: number;
  defaultReplacementCharge: number;
  specialCategoryFee: number;
  standardLoanDays: number;
}

export interface FineBreakdownItem {
  label: string;
  detail: string;
  amount: number;
  type: 'charge' | 'waiver';
}

export interface FineCalculationResult {
  overdueDays: number;
  isDamaged: boolean;
  isLost: boolean;
  isSpecialCategoryOverdue: boolean;
  isWaived: boolean;
  overdueCharge: number;
  damageCharge: number;
  replacementCharge: number;
  specialCategoryCharge: number;
  grossTotal: number;
  waivedAmount: number;
  netPayable: number;
  breakdown: FineBreakdownItem[];
}

export interface PolicyCheckRecord {
  id: string;
  checkedAt: string;
  studentId: string;
  studentName: string;
  bookId: string;
  bookName: string;
  issueDate: string;
  returnDate: string;
  overdueDays: number;
  membershipType: MembershipType;
  bookCategory: BookCategory;
  replacementCharge: number;
  exemptionReason: string;
  inputs: PropositionalInputs;
  outputs: PropositionalOutputs;
  status: 'NO_FINE' | 'WAIVED' | 'FINE_REQUIRED';
  statusLabel: string;
  fineResult: FineCalculationResult;
  explanation: string;
  triggeredConditions: string[];
}

export interface UserAccount {
  id: string;
  fullName: string;
  studentId: string;
  email: string;
  password: string; // Stored locally for client-side demo only
  createdAt: string;
}

export interface AuthSession {
  id: string;
  fullName: string;
  studentId: string;
  email: string;
}

export interface CheckerPrefillPreset {
  studentId?: string;
  studentName?: string;
  bookId?: string;
  bookName?: string;
  overdueDays?: number;
  membershipType?: MembershipType;
  bookCategory?: BookCategory;
  isDamaged?: boolean;
  isLost?: boolean;
  hasExemption?: boolean;
  exemptionReason?: string;
  replacementCharge?: number;
}
