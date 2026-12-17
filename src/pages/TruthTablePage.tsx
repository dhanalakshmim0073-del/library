import { useMemo, useState } from 'react';
import { Download, Printer, Sparkles } from 'lucide-react';
import {
  generateTruthTable,
  PROPOSITION_DESCRIPTIONS,
  TRUTH_TABLE_PRESETS,
  type TruthTablePresetId,
} from '../logic/propositionalLogic';

const CUSTOM_EXAMPLES = [
  { label: 'Payment Required', formula: '(P OR Q OR R) AND NOT (T AND NOT R)' },
  { label: 'Lost Override Check', formula: '(R AND T) -> D' },
  { label: 'Special + Damage', formula: '(S AND P) OR Q' },
  { label: 'Zero Fine Condition', formula: 'NOT P AND NOT Q AND NOT R' },
];

export function TruthTablePage() {
  const [selectedPreset, setSelectedPreset] = useState<TruthTablePresetId>('D');
  const [customFormula, setCustomFormula] = useState(
    '(P OR Q OR R) AND NOT (T AND NOT R)'
  );

  const { table, parseError } = useMemo(() => {
    try {
      const generated = generateTruthTable(selectedPreset, customFormula);
      return { table: generated, parseError: null };
    } catch (err) {
      return {
        table: null,
        parseError:
          err instanceof Error ? err.message : 'Invalid logical formula.',
      };
    }
  }, [selectedPreset, customFormula]);

  const activePresetMeta = TRUTH_TABLE_PRESETS.find(
    (p) => p.id === selectedPreset
  );

  const handleDownloadCsv = () => {
    if (!table) return;
    const headers: string[] = [
      '#',
      ...table.variables,
      ...table.intermediateColumns.map((c) => c.label),
      ...(table.isSystemTable
        ? ['F (P|Q|R)', 'W (T&!R)', 'D (F&!W)', 'C (S&P)']
        : [table.outputLabel]),
    ];

    const csvRows = [
      headers.join(','),
      ...table.rows.map((row) => {
        const vals: string[] = [
          String(row.rowIndex),
          ...table.variables.map((v) => (row.assignments[v] ? 'T' : 'F')),
          ...table.intermediateColumns.map((c) =>
            row.intermediate?.[c.key] ? 'T' : 'F'
          ),
          ...(table.isSystemTable && row.systemOutputs
            ? [
                row.systemOutputs.F ? 'T' : 'F',
                row.systemOutputs.W ? 'T' : 'F',
                row.systemOutputs.D ? 'T' : 'F',
                row.systemOutputs.C ? 'T' : 'F',
              ]
            : [row.output ? 'T' : 'F']),
        ];
        return vals.join(',');
      }),
    ];

    const blob = new Blob([csvRows.join('\n')], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `truth-table-${selectedPreset.toLowerCase()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="text-xs font-medium text-[#FF8C00]">
            Dynamic Boolean Matrix Computation
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-white sm:text-4xl">
            Truth Table Generator
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#BDBDBD]">
            Select a library policy formula or enter a custom propositional logic
            expression. Every row is computed dynamically in JavaScript across all{' '}
            <span className="font-mono text-white">2ⁿ</span> combinations.
          </p>
        </div>

        <div className="no-print flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={!table}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#171717] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-[#FF8C00] hover:text-[#FF8C00] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF8C00] px-3.5 py-2 text-xs font-bold text-[#0B0B0B] hover:bg-[#ff9e26] whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Table
          </button>
        </div>
      </div>

      {/* Expression Selector */}
      <div className="no-print mt-8 rounded-2xl border border-white/10 bg-[#171717] p-6">
        <h2 className="text-xs font-semibold text-[#FF8C00]">
          Select Logical Expression
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TRUTH_TABLE_PRESETS.map((preset) => {
            const active = selectedPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSelectedPreset(preset.id)}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  active
                    ? 'border-[#FF8C00] bg-[#FF8C00]/10'
                    : 'border-white/10 bg-[#0B0B0B] hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white">
                    {preset.title}
                  </span>
                  <span className="font-mono text-xs text-[#FF8C00]">
                    {1 << preset.variables.length} rows
                  </span>
                </div>
                <div className="mt-1.5 font-mono text-xs text-white/90">
                  {preset.formula}
                </div>
                <p className="mt-1.5 text-xs text-[#BDBDBD] line-clamp-2">
                  {preset.description}
                </p>
              </button>
            );
          })}

          {/* Custom Expression Mode Card */}
          <button
            type="button"
            onClick={() => setSelectedPreset('CUSTOM')}
            className={`rounded-xl border p-4 text-left transition-colors ${
              selectedPreset === 'CUSTOM'
                ? 'border-[#FF8C00] bg-[#FF8C00]/10'
                : 'border-white/10 bg-[#0B0B0B] hover:border-white/25'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <Sparkles className="h-3.5 w-3.5 text-[#FF8C00]" />
                Custom Expression
              </span>
              <span className="font-mono text-xs text-[#FF8C00]">Dynamic</span>
            </div>
            <div className="mt-1.5 font-mono text-xs text-white/90">
              P, Q, R, S, T · AND, OR, NOT, -&gt;, &lt;-&gt;
            </div>
            <p className="mt-1.5 text-xs text-[#BDBDBD]">
              Write your own propositional expression and evaluate all combinations.
            </p>
          </button>
        </div>

        {/* Custom Expression Input Box */}
        {selectedPreset === 'CUSTOM' && (
          <div className="mt-5 border-t border-white/10 pt-5">
            <label
              htmlFor="custom-logic-input"
              className="block text-xs font-medium text-[#BDBDBD]"
            >
              Custom Propositional Formula (Variables: P, Q, R, S, T · Operators:
              NOT/!, AND/&&, OR/||, -&gt;, &lt;-&gt;)
            </label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <input
                id="custom-logic-input"
                type="text"
                value={customFormula}
                onChange={(e) => setCustomFormula(e.target.value)}
                placeholder="e.g. (P OR Q) AND NOT R"
                className="flex-1 rounded-lg border border-white/15 bg-[#0B0B0B] px-4 py-2.5 font-mono text-sm text-white focus:border-[#FF8C00] focus:outline-none"
              />
              <div className="flex flex-wrap gap-2">
                {CUSTOM_EXAMPLES.map((ex) => (
                  <button
                    key={ex.label}
                    type="button"
                    onClick={() => setCustomFormula(ex.formula)}
                    className="rounded-lg border border-white/15 bg-[#0B0B0B] px-3 py-2 text-xs text-[#BDBDBD] hover:border-[#FF8C00] hover:text-white whitespace-nowrap shrink-0"
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
            </div>
            {parseError && (
              <p className="mt-2 text-xs text-red-400">{parseError}</p>
            )}
          </div>
        )}
      </div>

      {/* Summary & Legend Strip */}
      {table && (
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-2xl border border-white/10 bg-[#171717] p-5 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs text-[#BDBDBD]">Active Expression</div>
                <div className="mt-0.5 font-mono text-lg font-bold text-[#FF8C00]">
                  {table.outputLabel}
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                <span className="text-[#BDBDBD]">
                  Rows: <strong className="text-white">{table.rows.length}</strong>
                </span>
                <span className="text-emerald-400">
                  TRUE: <strong>{table.trueCount}</strong>
                </span>
                <span className="text-red-400">
                  FALSE: <strong>{table.falseCount}</strong>
                </span>
                <span className="text-white">
                  Type: <strong className="text-[#FF8C00]">{table.classification}</strong>
                </span>
              </div>
            </div>
            {activePresetMeta && (
              <p className="mt-2 text-xs text-[#BDBDBD]">
                {activePresetMeta.description}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#171717] p-5 lg:col-span-4">
            <div className="text-xs font-semibold text-white">
              Variables in Scope
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#BDBDBD]">
              {table.variables.map((v) => (
                <span key={v}>
                  <strong className="font-mono text-[#FF8C00]">{v}</strong> ={' '}
                  {PROPOSITION_DESCRIPTIONS[v].label}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Truth Table Display */}
      {table && (
        <div className="print-surface mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[#171717]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left font-mono text-sm tabular-nums">
              <thead>
                <tr className="border-b border-white/15 bg-[#0B0B0B] text-xs text-[#BDBDBD]">
                  <th className="px-4 py-3.5 font-semibold">#</th>
                  {table.variables.map((v) => (
                    <th key={v} className="px-4 py-3.5 text-center font-bold text-white">
                      {v}
                    </th>
                  ))}
                  {table.intermediateColumns.map((col) => (
                    <th
                      key={col.key}
                      className="border-l border-white/10 px-4 py-3.5 text-center font-semibold text-[#BDBDBD]"
                    >
                      {col.label}
                    </th>
                  ))}
                  {table.isSystemTable ? (
                    <>
                      <th className="border-l border-white/15 bg-[#FF8C00]/10 px-4 py-3.5 text-center font-bold text-[#FF8C00]">
                        F (P∨Q∨R)
                      </th>
                      <th className="bg-[#FF8C00]/10 px-4 py-3.5 text-center font-bold text-[#FF8C00]">
                        W (T∧¬R)
                      </th>
                      <th className="bg-[#FF8C00]/20 px-4 py-3.5 text-center font-bold text-white">
                        D (F∧¬W)
                      </th>
                      <th className="bg-[#FF8C00]/10 px-4 py-3.5 text-center font-bold text-[#FF8C00]">
                        C (S∧P)
                      </th>
                    </>
                  ) : (
                    <th className="border-l border-[#FF8C00]/40 bg-[#FF8C00]/15 px-5 py-3.5 text-center font-bold text-[#FF8C00]">
                      Output ({table.outputLabel})
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {table.rows.map((row) => (
                  <tr
                    key={row.rowIndex}
                    className="transition-colors hover:bg-white/[0.03]"
                  >
                    <td className="px-4 py-2.5 text-xs text-[#BDBDBD]">
                      {row.rowIndex}
                    </td>

                    {table.variables.map((v) => {
                      const val = Boolean(row.assignments[v]);
                      return (
                        <td
                          key={v}
                          className={`px-4 py-2.5 text-center font-semibold ${
                            val ? 'text-white' : 'text-[#737373]'
                          }`}
                        >
                          {val ? 'T' : 'F'}
                        </td>
                      );
                    })}

                    {table.intermediateColumns.map((col) => {
                      const val = Boolean(row.intermediate?.[col.key]);
                      return (
                        <td
                          key={col.key}
                          className={`border-l border-white/10 px-4 py-2.5 text-center ${
                            val ? 'text-white/90' : 'text-[#737373]'
                          }`}
                        >
                          {val ? 'T' : 'F'}
                        </td>
                      );
                    })}

                    {table.isSystemTable && row.systemOutputs ? (
                      <>
                        <td
                          className={`border-l border-white/15 bg-[#FF8C00]/[0.04] px-4 py-2.5 text-center font-bold ${
                            row.systemOutputs.F
                              ? 'text-red-400'
                              : 'text-emerald-400'
                          }`}
                        >
                          {row.systemOutputs.F ? 'T' : 'F'}
                        </td>
                        <td
                          className={`bg-[#FF8C00]/[0.04] px-4 py-2.5 text-center font-bold ${
                            row.systemOutputs.W
                              ? 'text-emerald-400'
                              : 'text-[#737373]'
                          }`}
                        >
                          {row.systemOutputs.W ? 'T' : 'F'}
                        </td>
                        <td
                          className={`bg-[#FF8C00]/10 px-4 py-2.5 text-center font-bold ${
                            row.systemOutputs.D
                              ? 'text-red-400'
                              : 'text-emerald-400'
                          }`}
                        >
                          {row.systemOutputs.D ? 'T' : 'F'}
                        </td>
                        <td
                          className={`bg-[#FF8C00]/[0.04] px-4 py-2.5 text-center font-bold ${
                            row.systemOutputs.C
                              ? 'text-[#FF8C00]'
                              : 'text-[#737373]'
                          }`}
                        >
                          {row.systemOutputs.C ? 'T' : 'F'}
                        </td>
                      </>
                    ) : (
                      <td
                        className={`border-l border-[#FF8C00]/30 bg-[#FF8C00]/[0.07] px-5 py-2.5 text-center font-bold ${
                          row.output ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {row.output ? 'T' : 'F'}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
