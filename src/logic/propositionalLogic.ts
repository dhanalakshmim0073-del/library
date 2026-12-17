import type {
  PolicyEvaluationResult,
  PropositionalInputs,
  PropositionalOutputs,
} from '../types/library';

export const PROPOSITION_DESCRIPTIONS: Record<
  keyof PropositionalInputs,
  { symbol: keyof PropositionalInputs; label: string; description: string }
> = {
  P: {
    symbol: 'P',
    label: 'Late Return',
    description: 'Book is returned after the due date (overdue days > 0).',
  },
  Q: {
    symbol: 'Q',
    label: 'Book Damaged',
    description: 'Returned volume has physical, binding, or water damage.',
  },
  R: {
    symbol: 'R',
    label: 'Book Lost',
    description: 'Book is declared lost or unrecoverable by the borrower.',
  },
  S: {
    symbol: 'S',
    label: 'Special Category',
    description: 'Book belongs to Reference, Rare Archive, or Course Reserve.',
  },
  T: {
    symbol: 'T',
    label: 'Valid Exemption',
    description: 'Borrower holds an approved medical, faculty, or academic waiver.',
  },
};

export function evaluatePropositionalPolicy(
  inputs: PropositionalInputs
): PolicyEvaluationResult {
  const { P, Q, R, S, T } = inputs;

  // Core propositional logic rules using actual JavaScript boolean operators
  const F = P || Q || R; // Fine Applicable
  const W = T && !R; // Fine Waiver (valid exemption unless book is lost)
  const D = F && !W; // Fine Payment Required
  const C = S && P; // Special Category Overdue Rule

  const outputs: PropositionalOutputs = { F, W, D, C };

  const triggeredConditions: string[] = [];
  if (P) triggeredConditions.push('P (Late Return After Due Date)');
  if (Q) triggeredConditions.push('Q (Damaged Book Condition)');
  if (R) triggeredConditions.push('R (Lost Book Declaration)');
  if (C) triggeredConditions.push('C = S ∧ P (Special Category Late Return)');
  if (T && !R) triggeredConditions.push('W = T ∧ ¬R (Valid Fine Waiver Applied)');
  if (T && R) {
    triggeredConditions.push(
      'Exemption Rejected (Lost book R = TRUE cannot be waived)'
    );
  }
  if (triggeredConditions.length === 0) {
    triggeredConditions.push('All penalty triggers FALSE (Compliant On-Time Return)');
  }

  let status: PolicyEvaluationResult['status'] = 'NO_FINE';
  let statusLabel = 'No Fine Applicable';

  if (D) {
    status = 'FINE_REQUIRED';
    statusLabel = 'Fine Payment Required';
  } else if (F && W) {
    status = 'WAIVED';
    statusLabel = 'Fine Waived Under Exemption';
  }

  const fmt = (val: boolean) => (val ? 'T' : 'F');

  const expressions: PolicyEvaluationResult['expressions'] = [
    {
      id: 'F',
      name: 'Fine Applicable',
      formula: 'F = P ∨ Q ∨ R',
      substituted: `F = ${fmt(P)} ∨ ${fmt(Q)} ∨ ${fmt(R)} → ${fmt(F)}`,
      result: F,
      summary: F
        ? 'At least one fine trigger (late, damaged, or lost) is TRUE.'
        : 'No late return, damage, or loss condition occurred.',
    },
    {
      id: 'W',
      name: 'Fine Waiver',
      formula: 'W = T ∧ ¬R',
      substituted: `W = ${fmt(T)} ∧ ¬${fmt(R)} → ${fmt(W)}`,
      result: W,
      summary: W
        ? 'Borrower has a valid exemption (T) and the book is not lost (¬R).'
        : T && R
          ? 'Exemption (T) is overridden because lost books (R) cannot be waived.'
          : 'No valid exemption is active.',
    },
    {
      id: 'D',
      name: 'Fine Payment Required',
      formula: 'D = F ∧ ¬W',
      substituted: `D = ${fmt(F)} ∧ ¬${fmt(W)} → ${fmt(D)}`,
      result: D,
      summary: D
        ? 'A fine is applicable (F) and no valid waiver applies (¬W).'
        : F && W
          ? 'Fine was triggered (F), but cancelled by an active waiver (W).'
          : 'No fine payment is required.',
    },
    {
      id: 'C',
      name: 'Special Category Rule',
      formula: 'C = S ∧ P',
      substituted: `C = ${fmt(S)} ∧ ${fmt(P)} → ${fmt(C)}`,
      result: C,
      summary: C
        ? 'Special category material was returned overdue; special surcharge applies.'
        : S
          ? 'Special category item returned on time (P is FALSE).'
          : 'Standard category circulation rules apply.',
    },
  ];

  // Build plain-English explanation
  let explanation = '';
  if (!F) {
    explanation =
      'No fine is applicable because the book was returned on or before its due date (P = F), in undamaged condition (Q = F), and not lost (R = F). Consequently, F = P ∨ Q ∨ R evaluates to FALSE and D = F ∧ ¬W is FALSE.';
  } else if (W) {
    const reasons: string[] = [];
    if (P) reasons.push('late return (P = T)');
    if (Q) reasons.push('book damage (Q = T)');
    explanation = `A fine condition was initially triggered due to ${reasons.join(' and ')} (F = TRUE). However, because the borrower holds a valid exemption (T = TRUE) and the book is not lost (R = FALSE), the waiver rule W = T ∧ ¬R evaluates to TRUE. Therefore, fine payment D = F ∧ ¬W evaluates to FALSE and all applicable fees are waived.`;
  } else {
    const reasons: string[] = [];
    if (P) reasons.push('overdue return (P = T)');
    if (Q) reasons.push('physical damage (Q = T)');
    if (R) reasons.push('lost item replacement (R = T)');
    const specialClause = C
      ? ' Additionally, the Special Category Rule (C = S ∧ P) is TRUE, adding the special collection overdue surcharge.'
      : '';
    const lostOverrideClause =
      T && R
        ? ' Although an exemption (T = T) was flagged, W = T ∧ ¬R evaluates to FALSE because lost items cannot be waived.'
        : '';
    explanation = `Fine payment is required because ${reasons.join(', ')} caused F = P ∨ Q ∨ R to evaluate to TRUE, while waiver W = T ∧ ¬R evaluated to FALSE. Thus D = F ∧ ¬W is TRUE.${lostOverrideClause}${specialClause}`;
  }

  return {
    inputs,
    outputs,
    status,
    statusLabel,
    triggeredConditions,
    expressions,
    explanation,
  };
}

// ============================================================================
// Dynamic Truth Table Generator & Custom Propositional Expression Parser
// ============================================================================

export type TruthTablePresetId = 'F' | 'W' | 'D' | 'C' | 'SYSTEM' | 'CUSTOM';

export interface TruthTablePreset {
  id: TruthTablePresetId;
  title: string;
  formula: string;
  variables: (keyof PropositionalInputs)[];
  description: string;
}

export const TRUTH_TABLE_PRESETS: TruthTablePreset[] = [
  {
    id: 'F',
    title: 'Fine Applicable',
    formula: 'F = P ∨ Q ∨ R',
    variables: ['P', 'Q', 'R'],
    description:
      'Evaluates to TRUE whenever a book is overdue (P), damaged (Q), or lost (R).',
  },
  {
    id: 'W',
    title: 'Fine Waiver',
    formula: 'W = T ∧ ¬R',
    variables: ['T', 'R'],
    description:
      'Evaluates to TRUE only when the user holds a valid exemption (T) and the book is not lost (¬R).',
  },
  {
    id: 'D',
    title: 'Fine Payment Required',
    formula: 'D = (P ∨ Q ∨ R) ∧ ¬(T ∧ ¬R)',
    variables: ['P', 'Q', 'R', 'T'],
    description:
      'Final payment gate combining fine applicability (F) and absence of a valid waiver (¬W).',
  },
  {
    id: 'C',
    title: 'Special Category Rule',
    formula: 'C = S ∧ P',
    variables: ['S', 'P'],
    description:
      'Triggers enhanced surcharge when a Reference, Rare, or Reserve volume (S) is returned late (P).',
  },
  {
    id: 'SYSTEM',
    title: 'Complete 5-Variable Policy System',
    formula: 'F, W, D, C over (P, Q, R, S, T)',
    variables: ['P', 'Q', 'R', 'S', 'T'],
    description:
      'All 32 combinations of the 5 propositional variables evaluating all 4 library policy outputs simultaneously.',
  },
];

export interface DynamicTruthRow {
  rowIndex: number;
  assignments: Partial<Record<keyof PropositionalInputs, boolean>>;
  intermediate?: Record<string, boolean>;
  output: boolean;
  systemOutputs?: PropositionalOutputs;
}

export interface GeneratedTruthTable {
  variables: (keyof PropositionalInputs)[];
  intermediateColumns: { key: string; label: string }[];
  outputLabel: string;
  isSystemTable: boolean;
  rows: DynamicTruthRow[];
  trueCount: number;
  falseCount: number;
  classification: 'Tautology' | 'Contradiction' | 'Contingency';
}

// Tokenizer + Recursive Descent Parser for custom propositional expressions
type Token =
  | { type: 'VAR'; value: keyof PropositionalInputs }
  | { type: 'NOT' }
  | { type: 'AND' }
  | { type: 'OR' }
  | { type: 'IMPLIES' }
  | { type: 'IFF' }
  | { type: 'LPAREN' }
  | { type: 'RPAREN' };

export function tokenizeFormula(raw: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const s = raw.trim();

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'LPAREN' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'RPAREN' });
      i++;
      continue;
    }
    if (ch === '!' || ch === '¬' || ch === '~') {
      tokens.push({ type: 'NOT' });
      i++;
      continue;
    }
    if (ch === '∧' || s.slice(i, i + 2) === '&&') {
      tokens.push({ type: 'AND' });
      i += ch === '∧' ? 1 : 2;
      continue;
    }
    if (ch === '&') {
      tokens.push({ type: 'AND' });
      i++;
      continue;
    }
    if (ch === '∨' || s.slice(i, i + 2) === '||') {
      tokens.push({ type: 'OR' });
      i += ch === '∨' ? 1 : 2;
      continue;
    }
    if (ch === '|') {
      tokens.push({ type: 'OR' });
      i++;
      continue;
    }
    if (s.slice(i, i + 3) === '<->' || ch === '↔') {
      tokens.push({ type: 'IFF' });
      i += ch === '↔' ? 1 : 3;
      continue;
    }
    if (s.slice(i, i + 2) === '->' || ch === '→') {
      tokens.push({ type: 'IMPLIES' });
      i += ch === '→' ? 1 : 2;
      continue;
    }
    if (/[A-Za-z]/.test(ch)) {
      let word = '';
      while (i < s.length && /[A-Za-z]/.test(s[i])) {
        word += s[i].toUpperCase();
        i++;
      }
      if (word === 'AND') tokens.push({ type: 'AND' });
      else if (word === 'OR') tokens.push({ type: 'OR' });
      else if (word === 'NOT') tokens.push({ type: 'NOT' });
      else if (word === 'IMPLIES') tokens.push({ type: 'IMPLIES' });
      else if (word === 'IFF') tokens.push({ type: 'IFF' });
      else if (
        word === 'P' ||
        word === 'Q' ||
        word === 'R' ||
        word === 'S' ||
        word === 'T'
      ) {
        tokens.push({ type: 'VAR', value: word });
      } else {
        throw new Error(
          `Unknown symbol "${word}". Use variables P, Q, R, S, T and operators NOT, AND, OR, ->, <->.`
        );
      }
      continue;
    }

    throw new Error(`Unexpected character "${ch}" in logical formula.`);
  }

  return tokens;
}

type AstNode =
  | { kind: 'var'; name: keyof PropositionalInputs }
  | { kind: 'not'; child: AstNode }
  | { kind: 'and'; left: AstNode; right: AstNode }
  | { kind: 'or'; left: AstNode; right: AstNode }
  | { kind: 'implies'; left: AstNode; right: AstNode }
  | { kind: 'iff'; left: AstNode; right: AstNode };

export function parseFormula(raw: string): {
  ast: AstNode;
  variables: (keyof PropositionalInputs)[];
} {
  const tokens = tokenizeFormula(raw);
  if (tokens.length === 0) {
    throw new Error('Please enter a propositional logic expression.');
  }

  let pos = 0;
  const usedVars = new Set<keyof PropositionalInputs>();

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  // Precedence: IFF < IMPLIES < OR < AND < NOT < Primary
  function parseIff(): AstNode {
    let node = parseImplies();
    while (peek()?.type === 'IFF') {
      consume();
      const right = parseImplies();
      node = { kind: 'iff', left: node, right };
    }
    return node;
  }

  function parseImplies(): AstNode {
    let node = parseOr();
    while (peek()?.type === 'IMPLIES') {
      consume();
      const right = parseOr();
      node = { kind: 'implies', left: node, right };
    }
    return node;
  }

  function parseOr(): AstNode {
    let node = parseAnd();
    while (peek()?.type === 'OR') {
      consume();
      const right = parseAnd();
      node = { kind: 'or', left: node, right };
    }
    return node;
  }

  function parseAnd(): AstNode {
    let node = parseNot();
    while (peek()?.type === 'AND') {
      consume();
      const right = parseNot();
      node = { kind: 'and', left: node, right };
    }
    return node;
  }

  function parseNot(): AstNode {
    if (peek()?.type === 'NOT') {
      consume();
      return { kind: 'not', child: parseNot() };
    }
    return parsePrimary();
  }

  function parsePrimary(): AstNode {
    const tok = peek();
    if (!tok) {
      throw new Error('Unexpected end of expression.');
    }
    if (tok.type === 'VAR') {
      consume();
      usedVars.add(tok.value);
      return { kind: 'var', name: tok.value };
    }
    if (tok.type === 'LPAREN') {
      consume();
      const inner = parseIff();
      if (peek()?.type !== 'RPAREN') {
        throw new Error('Missing closing parenthesis ")".');
      }
      consume();
      return inner;
    }
    throw new Error('Invalid syntax near operator or parenthesis.');
  }

  const ast = parseIff();
  if (pos < tokens.length) {
    throw new Error('Unexpected trailing tokens in formula.');
  }

  const orderedVars = (['P', 'Q', 'R', 'S', 'T'] as const).filter((v) =>
    usedVars.has(v)
  );
  return { ast, variables: orderedVars };
}

function evalAst(
  node: AstNode,
  env: Partial<Record<keyof PropositionalInputs, boolean>>
): boolean {
  switch (node.kind) {
    case 'var':
      return Boolean(env[node.name]);
    case 'not':
      return !evalAst(node.child, env);
    case 'and':
      return evalAst(node.left, env) && evalAst(node.right, env);
    case 'or':
      return evalAst(node.left, env) || evalAst(node.right, env);
    case 'implies':
      return !evalAst(node.left, env) || evalAst(node.right, env);
    case 'iff':
      return evalAst(node.left, env) === evalAst(node.right, env);
  }
}

export function generateTruthTable(
  presetId: TruthTablePresetId,
  customFormula = '(P OR Q) AND NOT T'
): GeneratedTruthTable {
  if (presetId === 'CUSTOM') {
    const { ast, variables } = parseFormula(customFormula);
    const vars = variables.length > 0 ? variables : (['P'] as (keyof PropositionalInputs)[]);
    const totalRows = 1 << vars.length;
    const rows: DynamicTruthRow[] = [];
    let trueCount = 0;

    for (let mask = totalRows - 1; mask >= 0; mask--) {
      const assignments: Partial<Record<keyof PropositionalInputs, boolean>> = {};
      vars.forEach((v, idx) => {
        const bit = (mask >> (vars.length - 1 - idx)) & 1;
        assignments[v] = bit === 1;
      });
      const output = evalAst(ast, assignments);
      if (output) trueCount++;
      rows.push({
        rowIndex: totalRows - mask,
        assignments,
        output,
      });
    }

    const falseCount = totalRows - trueCount;
    const classification =
      trueCount === totalRows
        ? 'Tautology'
        : trueCount === 0
          ? 'Contradiction'
          : 'Contingency';

    return {
      variables: vars,
      intermediateColumns: [],
      outputLabel: customFormula.trim(),
      isSystemTable: false,
      rows,
      trueCount,
      falseCount,
      classification,
    };
  }

  const preset = TRUTH_TABLE_PRESETS.find((p) => p.id === presetId)!;
  const vars = preset.variables;
  const totalRows = 1 << vars.length;
  const rows: DynamicTruthRow[] = [];
  let trueCount = 0;

  for (let mask = totalRows - 1; mask >= 0; mask--) {
    const assignments: Partial<Record<keyof PropositionalInputs, boolean>> = {};
    vars.forEach((v, idx) => {
      const bit = (mask >> (vars.length - 1 - idx)) & 1;
      assignments[v] = bit === 1;
    });

    const P = Boolean(assignments.P);
    const Q = Boolean(assignments.Q);
    const R = Boolean(assignments.R);
    const S = Boolean(assignments.S);
    const T = Boolean(assignments.T);

    // Dynamic JavaScript logical evaluations
    const F = P || Q || R;
    const W = T && !R;
    const D = F && !W;
    const C = S && P;

    let output = false;
    const intermediate: Record<string, boolean> = {};

    if (presetId === 'F') {
      output = F;
    } else if (presetId === 'W') {
      intermediate['notR'] = !R;
      output = W;
    } else if (presetId === 'D') {
      intermediate['F'] = F;
      intermediate['W'] = W;
      intermediate['notW'] = !W;
      output = D;
    } else if (presetId === 'C') {
      output = C;
    } else if (presetId === 'SYSTEM') {
      output = D;
    }

    if (output) trueCount++;

    rows.push({
      rowIndex: totalRows - mask,
      assignments,
      intermediate,
      output,
      systemOutputs: presetId === 'SYSTEM' ? { F, W, D, C } : undefined,
    });
  }

  const intermediateColumns =
    presetId === 'W'
      ? [{ key: 'notR', label: '¬R' }]
      : presetId === 'D'
        ? [
            { key: 'F', label: 'F (P∨Q∨R)' },
            { key: 'W', label: 'W (T∧¬R)' },
            { key: 'notW', label: '¬W' },
          ]
        : [];

  const falseCount = totalRows - trueCount;
  const classification =
    trueCount === totalRows
      ? 'Tautology'
      : trueCount === 0
        ? 'Contradiction'
        : 'Contingency';

  return {
    variables: vars,
    intermediateColumns,
    outputLabel: preset.formula,
    isSystemTable: presetId === 'SYSTEM',
    rows,
    trueCount,
    falseCount,
    classification,
  };
}
