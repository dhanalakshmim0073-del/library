import { ArrowRight, BookOpenCheck, Cpu, FileCheck2, Layers } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function AboutPage() {
  const { navigate } = useApp();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-white/10 pb-6">
        <p className="text-xs font-medium text-[#FF8C00]">
          System Architecture & Methodology
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold text-white sm:text-4xl">
          About Library Fines Policy Checker
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#BDBDBD] sm:text-base">
          An academic and operational web application demonstrating how formal
          propositional logic powers deterministic, auditable library fine
          enforcement.
        </p>
      </div>

      {/* Why Propositional Logic */}
      <section className="mt-8 rounded-2xl border border-white/10 bg-[#171717] p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-white">
          Why Propositional Logic for Library Policies?
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#BDBDBD]">
          Traditional library circulation policies often suffer from conflicting
          interpretations—for example, whether a faculty exemption waives a lost
          book fee, or how special reference collections interact with late returns.
          By encoding every rule as boolean propositions (<span className="font-mono text-white">P, Q, R, S, T</span>)
          and logical connectives (<span className="font-mono text-[#FF8C00]">∧, ∨, ¬</span>),
          every fine decision becomes mathematically verifiable and consistent.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-[#0B0B0B] p-4">
            <div className="font-mono text-sm font-bold text-[#FF8C00]">
              F = P ∨ Q ∨ R
            </div>
            <div className="mt-1 text-sm font-semibold text-white">
              Fine Applicability Gate
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#BDBDBD]">
              Disjunction ensures a fine applies if the volume is overdue (P),
              damaged (Q), or lost (R).
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0B0B0B] p-4">
            <div className="font-mono text-sm font-bold text-emerald-400">
              W = T ∧ ¬R
            </div>
            <div className="mt-1 text-sm font-semibold text-white">
              Exemption Waiver Gate
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#BDBDBD]">
              Conjunction with negation guarantees an exemption (T) waives fines
              only if the item is not lost (¬R).
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0B0B0B] p-4">
            <div className="font-mono text-sm font-bold text-red-400">
              D = F ∧ ¬W
            </div>
            <div className="mt-1 text-sm font-semibold text-white">
              Final Payment Decision
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#BDBDBD]">
              Payment is required if and only if a fine is applicable (F) and no
              valid waiver cancels it (¬W).
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0B0B0B] p-4">
            <div className="font-mono text-sm font-bold text-white">
              C = S ∧ P
            </div>
            <div className="mt-1 text-sm font-semibold text-white">
              Special Category Late Rule
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#BDBDBD]">
              Applies priority collection surcharge only when a Reference, Rare, or
              Reserve volume (S) is returned overdue (P).
            </p>
          </div>
        </div>
      </section>

      {/* How to Use Steps */}
      <section className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
          <Cpu className="h-6 w-6 text-[#FF8C00]" />
          <h3 className="mt-4 font-display text-base font-bold text-white">
            1. Evaluate in Policy Checker
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#BDBDBD]">
            Enter student and book details, select dates or overdue days, toggle
            damage/loss/exemption flags, and inspect live logical proofs.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
          <Layers className="h-6 w-6 text-[#FF8C00]" />
          <h3 className="mt-4 font-display text-base font-bold text-white">
            2. Verify via Truth Tables
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#BDBDBD]">
            Generate complete 2ⁿ truth tables for every built-in formula or test
            custom propositional formulas in the interactive sandbox.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
          <FileCheck2 className="h-6 w-6 text-[#FF8C00]" />
          <h3 className="mt-4 font-display text-base font-bold text-white">
            3. Track & Export Reports
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#BDBDBD]">
            Save evaluations to local history, review analytics in the Dashboard,
            and print or download clean fine reports.
          </p>
        </div>
      </section>

      {/* Footer CTA */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#171717] p-6">
        <div className="flex items-center gap-3">
          <BookOpenCheck className="h-6 w-6 text-[#FF8C00]" />
          <div>
            <div className="text-sm font-bold text-white">
              Ready to evaluate a book return?
            </div>
            <div className="text-xs text-[#BDBDBD]">
              Start a real-time propositional check or customize fine rates.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('checker')}
          className="inline-flex items-center gap-2 rounded-lg bg-[#FF8C00] px-5 py-2.5 text-xs font-bold text-[#0B0B0B] hover:bg-[#ff9e26]"
        >
          Go to Policy Checker
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
