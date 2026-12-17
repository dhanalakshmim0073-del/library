import { ArrowRight, BookMarked } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LIBRARY_POLICY_RULES } from '../data/sampleData';

export function PolicyRulesPage() {
  const { openCheckerWithPreset, navigate } = useApp();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="text-xs font-medium text-[#FF8C00]">
            Formal Circulation Governance
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-white sm:text-4xl">
            Library Policy Rules
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#BDBDBD]">
            Every circulation regulation is mapped to an unambiguous propositional logic
            expression. Click any rule to test a matching scenario directly in the
            Policy Checker.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('truth-table')}
          className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#171717] px-4 py-2.5 text-xs font-semibold text-white hover:border-[#FF8C00] hover:text-[#FF8C00] whitespace-nowrap shrink-0"
        >
          Inspect Truth Tables
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Rules Grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {LIBRARY_POLICY_RULES.map((rule) => (
          <article
            key={rule.id}
            className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#171717] p-6 sm:p-7 transition-colors hover:border-[#FF8C00]/50"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs font-semibold text-[#FF8C00]">
                  Policy {rule.number}
                </span>
                <span className="text-xs text-[#BDBDBD]">{rule.outcome}</span>
              </div>

              <h2 className="mt-2.5 font-display text-xl font-bold text-white">
                {rule.title}
              </h2>

              {/* Propositional Formula Box */}
              <div className="mt-4 rounded-xl border border-white/10 bg-[#0B0B0B] p-4">
                <div className="text-[11px] font-medium text-[#BDBDBD]">
                  Propositional Logic Expression
                </div>
                <div className="mt-1 font-mono text-base font-bold text-[#FF8C00]">
                  {rule.formula}
                </div>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono text-[#BDBDBD]">
                  {rule.variables.map((v, i) => (
                    <span key={i}>{v}</span>
                  ))}
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#BDBDBD]">
                {rule.explanation}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#BDBDBD]">
                <BookMarked className="h-3.5 w-3.5 text-[#FF8C00]" />
                {rule.rateNote}
              </span>
              <button
                type="button"
                onClick={() => openCheckerWithPreset(rule.preset)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF8C00] px-4 py-2 text-xs font-bold text-[#0B0B0B] transition-colors hover:bg-[#ff9e26] whitespace-nowrap shrink-0"
              >
                Test This Rule
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
