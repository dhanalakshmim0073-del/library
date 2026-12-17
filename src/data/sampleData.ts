import { calculateLibraryFine, DEFAULT_FINE_SETTINGS } from '../logic/fineCalculator';
import { evaluatePropositionalPolicy } from '../logic/propositionalLogic';
import type {
  BookCategory,
  CheckerPrefillPreset,
  MembershipType,
  PolicyCheckRecord,
  PropositionalInputs,
  UserAccount,
} from '../types/library';

export const DEMO_USERS: UserAccount[] = [
  {
    id: 'usr-demo-1',
    fullName: 'Aarav Sharma',
    studentId: 'STU-2026-0412',
    email: 'aarav.sharma@campus.edu',
    password: 'Library@2026',
    createdAt: '2026-11-10T09:15:00.000Z',
  },
];

interface RawSampleSeed {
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
}

const RAW_SEEDS: RawSampleSeed[] = [
  {
    id: 'CHK-2026-101',
    checkedAt: '2026-12-16T14:20:00.000Z',
    studentId: 'STU-2026-0412',
    studentName: 'Aarav Sharma',
    bookId: 'BK-CS-302',
    bookName: 'Discrete Mathematics and Its Applications',
    issueDate: '2026-11-20',
    returnDate: '2026-12-16',
    overdueDays: 12,
    membershipType: 'Student',
    bookCategory: 'Textbooks',
    replacementCharge: 0,
    exemptionReason: '',
    inputs: { P: true, Q: false, R: false, S: false, T: false },
  },
  {
    id: 'CHK-2026-102',
    checkedAt: '2026-12-15T11:05:00.000Z',
    studentId: 'FAC-2026-0089',
    studentName: 'Dr. Meera Nair',
    bookId: 'BK-REF-118',
    bookName: 'Handbook of Formal Logic & Automata',
    issueDate: '2026-11-24',
    returnDate: '2026-12-15',
    overdueDays: 7,
    membershipType: 'Faculty',
    bookCategory: 'Reference',
    replacementCharge: 0,
    exemptionReason: 'Approved Academic Research Exemption',
    inputs: { P: true, Q: false, R: false, S: true, T: true },
  },
  {
    id: 'CHK-2026-103',
    checkedAt: '2026-12-14T16:40:00.000Z',
    studentId: 'STU-2026-0719',
    studentName: 'Rohan Verma',
    bookId: 'BK-GEN-554',
    bookName: 'Introduction to Algorithms (4th Ed.)',
    issueDate: '2026-11-25',
    returnDate: '2026-12-14',
    overdueDays: 5,
    membershipType: 'Student',
    bookCategory: 'General Circulation',
    replacementCharge: 0,
    exemptionReason: '',
    inputs: { P: true, Q: true, R: false, S: false, T: false },
  },
  {
    id: 'CHK-2026-104',
    checkedAt: '2026-12-13T10:12:00.000Z',
    studentId: 'STU-2026-0934',
    studentName: 'Priya Deshmukh',
    bookId: 'BK-RES-042',
    bookName: 'Operating System Concepts (Reserve Copy)',
    issueDate: '2026-12-01',
    returnDate: '2026-12-13',
    overdueDays: 0,
    membershipType: 'Student',
    bookCategory: 'Course Reserve',
    replacementCharge: 0,
    exemptionReason: '',
    inputs: { P: false, Q: false, R: false, S: true, T: false },
  },
  {
    id: 'CHK-2026-105',
    checkedAt: '2026-12-12T15:50:00.000Z',
    studentId: 'STU-2026-0528',
    studentName: 'Kabir Malhotra',
    bookId: 'BK-RAR-009',
    bookName: 'Principia Mathematica (Archival Reprint)',
    issueDate: '2026-11-18',
    returnDate: '2026-12-12',
    overdueDays: 10,
    membershipType: 'Student',
    bookCategory: 'Rare Archive',
    replacementCharge: 1450,
    exemptionReason: 'Medical Certificate (Inapplicable to Lost Items)',
    inputs: { P: true, Q: false, R: true, S: true, T: true },
  },
  {
    id: 'CHK-2026-106',
    checkedAt: '2026-12-11T09:30:00.000Z',
    studentId: 'STU-2026-0603',
    studentName: 'Ananya Iyer',
    bookId: 'BK-REF-204',
    bookName: 'IEEE Software Engineering Compendium',
    issueDate: '2026-11-23',
    returnDate: '2026-12-11',
    overdueDays: 4,
    membershipType: 'Student',
    bookCategory: 'Reference',
    replacementCharge: 0,
    exemptionReason: '',
    inputs: { P: true, Q: false, R: false, S: true, T: false },
  },
];

export function buildInitialSampleHistory(): PolicyCheckRecord[] {
  return RAW_SEEDS.map((seed) => {
    const policy = evaluatePropositionalPolicy(seed.inputs);
    const fineResult = calculateLibraryFine({
      overdueDays: seed.overdueDays,
      isDamaged: seed.inputs.Q,
      isLost: seed.inputs.R,
      replacementCharge: seed.replacementCharge,
      outputs: policy.outputs,
      settings: DEFAULT_FINE_SETTINGS,
    });

    return {
      ...seed,
      outputs: policy.outputs,
      status: policy.status,
      statusLabel: policy.statusLabel,
      fineResult,
      explanation: policy.explanation,
      triggeredConditions: policy.triggeredConditions,
    };
  });
}

export interface LibraryPolicyRuleDoc {
  id: string;
  number: string;
  title: string;
  formula: string;
  variables: string[];
  outcome: string;
  explanation: string;
  rateNote: string;
  preset: CheckerPrefillPreset;
}

export const LIBRARY_POLICY_RULES: LibraryPolicyRuleDoc[] = [
  {
    id: 'return-policy',
    number: '01',
    title: 'Book Return Policy',
    formula: '¬P ∧ ¬Q ∧ ¬R → ¬F',
    variables: ['P = Late Return', 'Q = Damaged', 'R = Lost', 'F = Fine Applicable'],
    outcome: 'No Fine Charged (₹0)',
    explanation:
      'Every borrowed volume must be returned on or before the 14-day due date in intact physical condition. When P, Q, and R are all FALSE, no fine trigger is activated and F evaluates to FALSE.',
    rateNote: 'Standard circulation period: 14 calendar days.',
    preset: {
      studentId: 'STU-2026-0934',
      studentName: 'Priya Deshmukh',
      bookId: 'BK-GEN-101',
      bookName: 'Clean Code: Agile Software Craftsmanship',
      overdueDays: 0,
      membershipType: 'Student',
      bookCategory: 'General Circulation',
      isDamaged: false,
      isLost: false,
      hasExemption: false,
    },
  },
  {
    id: 'late-return-policy',
    number: '02',
    title: 'Late Return Policy',
    formula: 'F = P ∨ Q ∨ R  (with P = TRUE)',
    variables: ['P = Overdue Days > 0', 'F = Fine Applicable'],
    outcome: 'Tiered Daily Overdue Fine',
    explanation:
      'Returning a book after the due date sets proposition P = TRUE, which immediately forces F = P ∨ Q ∨ R to TRUE. Fines accumulate on a progressive daily slab to encourage timely circulation.',
    rateNote: 'Days 1–5: ₹2/day · Days 6–10: ₹5/day · Beyond 10 days: ₹10/day.',
    preset: {
      studentId: 'STU-2026-0412',
      studentName: 'Aarav Sharma',
      bookId: 'BK-CS-302',
      bookName: 'Discrete Mathematics and Its Applications',
      overdueDays: 12,
      membershipType: 'Student',
      bookCategory: 'Textbooks',
      isDamaged: false,
      isLost: false,
      hasExemption: false,
    },
  },
  {
    id: 'damaged-book-policy',
    number: '03',
    title: 'Damaged Book Policy',
    formula: 'Q → F  (Repairable Damage: Q ∧ ¬R)',
    variables: ['Q = Book Damaged', 'R = Book Lost', 'F = Fine Applicable'],
    outcome: 'Additional ₹100 Repair Assessment',
    explanation:
      'If a returned book exhibits torn pages, broken spine, annotations, or liquid damage, proposition Q becomes TRUE. A fixed repair assessment is added on top of any overdue fees.',
    rateNote: 'Default damaged book surcharge: ₹100 (configurable in Calculator Settings).',
    preset: {
      studentId: 'STU-2026-0719',
      studentName: 'Rohan Verma',
      bookId: 'BK-GEN-554',
      bookName: 'Introduction to Algorithms',
      overdueDays: 3,
      membershipType: 'Student',
      bookCategory: 'General Circulation',
      isDamaged: true,
      isLost: false,
      hasExemption: false,
    },
  },
  {
    id: 'lost-book-policy',
    number: '04',
    title: 'Lost Book Policy',
    formula: 'R → (F ∧ ¬W) → D',
    variables: ['R = Book Lost', 'W = Fine Waiver', 'D = Payment Required'],
    outcome: 'Mandatory Replacement Charge (Non-Waivable)',
    explanation:
      'When a book is declared lost (R = TRUE), F is guaranteed TRUE and the waiver expression W = T ∧ ¬R becomes FALSE regardless of exemption status T. The borrower must pay the catalog replacement cost.',
    rateNote: 'Replacement valuation specified per catalog item (default ₹850).',
    preset: {
      studentId: 'STU-2026-0528',
      studentName: 'Kabir Malhotra',
      bookId: 'BK-RAR-009',
      bookName: 'Principia Mathematica (Archival Reprint)',
      overdueDays: 10,
      membershipType: 'Student',
      bookCategory: 'Rare Archive',
      isDamaged: false,
      isLost: true,
      hasExemption: true,
      exemptionReason: 'Medical Certificate (Overridden by Lost Policy)',
      replacementCharge: 1200,
    },
  },
  {
    id: 'exemption-policy',
    number: '05',
    title: 'Fine Exemption Policy',
    formula: 'W = T ∧ ¬R  and  D = F ∧ ¬W',
    variables: ['T = Valid Exemption', 'R = Book Lost', 'W = Waiver', 'D = Payment Required'],
    outcome: 'Full Fine Waiver (Unless Book Is Lost)',
    explanation:
      'Faculty research privileges, verified medical emergencies, or institutional duty certificates set T = TRUE. Provided the book is not lost (¬R), W evaluates to TRUE and suppresses final payment D = F ∧ ¬W.',
    rateNote: 'Applies to overdue and damage surcharges; never covers lost books.',
    preset: {
      studentId: 'FAC-2026-0089',
      studentName: 'Dr. Meera Nair',
      bookId: 'BK-REF-118',
      bookName: 'Handbook of Formal Logic & Automata',
      overdueDays: 7,
      membershipType: 'Faculty',
      bookCategory: 'Reference',
      isDamaged: false,
      isLost: false,
      hasExemption: true,
      exemptionReason: 'Approved Faculty Research Exemption',
    },
  },
  {
    id: 'special-category-policy',
    number: '06',
    title: 'Special Category Book Policy',
    formula: 'C = S ∧ P',
    variables: ['S = Special Category', 'P = Late Return', 'C = Special Rule Triggered'],
    outcome: 'Priority Circulation Surcharge Applied',
    explanation:
      'Reference volumes, Rare Archives, and Course Reserves carry S = TRUE. When returned on time (P = FALSE), C evaluates to FALSE with zero penalty; when returned overdue (P = TRUE), C triggers an added surcharge.',
    rateNote: 'Default special category late fee: ₹50 (configurable in Calculator Settings).',
    preset: {
      studentId: 'STU-2026-0603',
      studentName: 'Ananya Iyer',
      bookId: 'BK-REF-204',
      bookName: 'IEEE Software Engineering Compendium',
      overdueDays: 4,
      membershipType: 'Student',
      bookCategory: 'Reference',
      isDamaged: false,
      isLost: false,
      hasExemption: false,
    },
  },
];
