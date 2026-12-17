import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Scale,
  Table2,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatINR } from '../logic/fineCalculator';

const HERO_IMAGE_PATH = '/src/assets/images/library_hero_archive_1797479718416.jpg';

export function HomePage() {
  const { navigate, history } = useApp();
  const [imgError, setImgError] = useState(false);

  const totalChecked = history.length;
  const totalWaived = history.filter((r) => r.status === 'WAIVED').length;
  const totalCalculated = history.reduce(
    (sum, r) => sum + r.fineResult.netPayable,
    0
  );

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 lg:pt-14">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Left Text Column */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#171717] p-8 sm:p-10 lg:col-span-6">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#FF8C00]">
                Propositional Logic Governance · Academic Library Circulation
              </p>

              <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-5xl">
                Smart Library Fines Policy Checker
              </h1>

              <p className="mt-4 text-lg font-medium text-white/90">
                Check, calculate, and validate library fines using propositional logic.
              </p>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#BDBDBD] sm:text-base">
                Replace ambiguous manual fee lookups with deterministic boolean rules.
                Evaluate late returns, book damage, lost volume replacement, special
                category surcharges, and exemptions in real time—complete with full
                truth table verification and printable audit reports.
              </p>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('checker')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#FF8C00] px-6 py-3 text-sm font-bold text-[#0B0B0B] transition-colors duration-150 hover:bg-[#ff9e26] whitespace-nowrap shrink-0"
                >
                  Check Your Fine
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('rules')}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#0B0B0B] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:border-[#FF8C00] hover:text-[#FF8C00] whitespace-nowrap shrink-0"
                >
                  Learn About Policies
                </button>
              </div>
            </div>

            {/* Live Propositional Formula Strip */}
            <div className="mt-10 border-t border-white/10 pt-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 font-mono text-xs">
                <div>
                  <div className="text-[#BDBDBD]">Fine Applicable</div>
                  <div className="mt-1 font-semibold text-white">F = P ∨ Q ∨ R</div>
                </div>
                <div>
                  <div className="text-[#BDBDBD]">Fine Waiver</div>
                  <div className="mt-1 font-semibold text-emerald-400">W = T ∧ ¬R</div>
                </div>
                <div>
                  <div className="text-[#BDBDBD]">Payment Gate</div>
                  <div className="mt-1 font-semibold text-[#FF8C00]">D = F ∧ ¬W</div>
                </div>
                <div>
                  <div className="text-[#BDBDBD]">Special Rule</div>
                  <div className="mt-1 font-semibold text-white">C = S ∧ P</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Media Column */}
          <div className="relative min-h-[340px] overflow-hidden rounded-2xl border border-white/10 bg-[#171717] lg:col-span-6">
            {!imgError ? (
              <img
                src={HERO_IMAGE_PATH}
                alt="Modern university library reading room with warm desk lighting"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover lg:absolute lg:inset-0"
              />
            ) : (
              <div className="flex h-full min-h-[340px] flex-col items-center justify-center bg-gradient-to-br from-[#171717] via-[#0B0B0B] to-[#261605] p-8 text-center">
                <BookOpen className="h-14 w-14 text-[#FF8C00]" />
                <p className="mt-4 font-display text-lg font-semibold text-white">
                  Propositional Circulation Engine
                </p>
                <p className="mt-1 text-sm text-[#BDBDBD]">
                  5 Boolean Variables · 4 Policy Gates · Real-Time Truth Tables
                </p>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/95 via-[#0B0B0B]/30 to-transparent" />

            {/* Overlaid Caption */}
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4">
                <div>
                  <p className="text-xs font-mono text-[#FF8C00]">
                    5 Variables · 32 Truth Combinations
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-white">
                    Every fine decision traced to formal boolean logic
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('truth-table')}
                  className="rounded-lg border border-white/20 bg-[#0B0B0B]/80 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:border-[#FF8C00] hover:text-[#FF8C00] whitespace-nowrap shrink-0"
                >
                  Open Truth Table
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Quick Metrics Row */}
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-[#171717] p-5">
            <div className="text-xs text-[#BDBDBD]">Records Evaluated</div>
            <div className="mt-1.5 font-mono text-2xl font-bold text-white tabular-nums">
              {totalChecked}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#171717] p-5">
            <div className="text-xs text-[#BDBDBD]">Exemptions Waived</div>
            <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
              {totalWaived}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#171717] p-5">
            <div className="text-xs text-[#BDBDBD]">Total Fines Tracked</div>
            <div className="mt-1.5 font-mono text-2xl font-bold text-[#FF8C00] tabular-nums">
              {formatINR(totalCalculated)}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#171717] p-5">
            <div className="text-xs text-[#BDBDBD]">Active Logic Rules</div>
            <div className="mt-1.5 font-mono text-2xl font-bold text-white tabular-nums">
              6 Policies
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Core Capabilities
            </h2>
            <p className="mt-1.5 text-sm text-[#BDBDBD]">
              Built for students, faculty, and librarians seeking zero-ambiguity fine validation.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="text-sm font-semibold text-[#FF8C00] hover:underline whitespace-nowrap shrink-0"
          >
            View Audit Dashboard
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => navigate('calculator')}
            className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#171717] p-6 text-left transition-all duration-150 hover:border-[#FF8C00]/60"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B0B0B] text-[#FF8C00] border border-white/10">
                  <Calculator className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs text-[#BDBDBD]">01</span>
              </div>
              <h3 className="mt-5 font-display text-lg font-bold text-white group-hover:text-[#FF8C00] transition-colors">
                Automated Fine Calculation
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#BDBDBD]">
                Compute tiered daily overdue rates (₹2, ₹5, ₹10), damage penalties,
                lost replacement fees, and custom library rate slabs instantly.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF8C00]">
              Open Calculator <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('truth-table')}
            className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#171717] p-6 text-left transition-all duration-150 hover:border-[#FF8C00]/60"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B0B0B] text-[#FF8C00] border border-white/10">
                  <Table2 className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs text-[#BDBDBD]">02</span>
              </div>
              <h3 className="mt-5 font-display text-lg font-bold text-white group-hover:text-[#FF8C00] transition-colors">
                Propositional Logic-Based Validation
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#BDBDBD]">
                Evaluate boolean expressions F, W, D, and C dynamically and generate
                complete truth tables across every variable combination.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF8C00]">
              Explore Truth Tables <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('rules')}
            className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#171717] p-6 text-left transition-all duration-150 hover:border-[#FF8C00]/60"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B0B0B] text-[#FF8C00] border border-white/10">
                  <Scale className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs text-[#BDBDBD]">03</span>
              </div>
              <h3 className="mt-5 font-display text-lg font-bold text-white group-hover:text-[#FF8C00] transition-colors">
                Transparent Policy Checking
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#BDBDBD]">
                Inspect every circulation rule—from late returns and rare archives
                to non-waivable lost item declarations—with plain-English proofs.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF8C00]">
              Read Policy Rules <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('checker')}
            className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#171717] p-6 text-left transition-all duration-150 hover:border-[#FF8C00]/60"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B0B0B] text-[#FF8C00] border border-white/10">
                  <Zap className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs text-[#BDBDBD]">04</span>
              </div>
              <h3 className="mt-5 font-display text-lg font-bold text-white group-hover:text-[#FF8C00] transition-colors">
                Instant Results
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#BDBDBD]">
                See live logical substitution, triggered conditions, rupee totals,
                and exportable fine reports update as you enter loan details.
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF8C00]">
              Launch Checker <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </section>

      {/* Propositional Variable Quick Reference */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-white/10 bg-[#171717] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Propositional Variables at a Glance
              </h2>
              <p className="mt-1 text-sm text-[#BDBDBD]">
                Five atomic boolean propositions drive all library fine determinations.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('checker')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#FF8C00] px-4 py-2 text-xs font-bold text-[#0B0B0B] hover:bg-[#ff9e26] whitespace-nowrap shrink-0"
            >
              <CheckCircle2 className="h-4 w-4" />
              Test Live Scenario
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { sym: 'P', title: 'Late Return', desc: 'Returned after due date (overdue > 0)' },
              { sym: 'Q', title: 'Book Damaged', desc: 'Physical, spine, or page damage noted' },
              { sym: 'R', title: 'Book Lost', desc: 'Volume declared lost (cannot be waived)' },
              { sym: 'S', title: 'Special Category', desc: 'Reference, Rare Archive, or Reserve' },
              { sym: 'T', title: 'Valid Exemption', desc: 'Approved faculty or medical waiver' },
            ].map((item) => (
              <div
                key={item.sym}
                className="rounded-xl border border-white/10 bg-[#0B0B0B] p-4"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#FF8C00]/15 font-mono text-sm font-bold text-[#FF8C00]">
                    {item.sym}
                  </span>
                  <span className="text-sm font-semibold text-white">{item.title}</span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#BDBDBD]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
