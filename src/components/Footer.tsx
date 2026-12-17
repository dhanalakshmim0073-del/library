import { BookOpenCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Footer() {
  const { navigate } = useApp();

  return (
    <footer className="no-print border-t border-white/10 bg-[#171717]">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF8C00] text-[#0B0B0B]">
            <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <div className="font-display text-sm font-bold text-white">
              Library Fines Policy Checker
            </div>
            <div className="text-xs text-[#BDBDBD]">
              Propositional Logic Circulation & Fee Validation
            </div>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-5 text-xs text-[#BDBDBD]">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="hover:text-[#FF8C00]"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => navigate('checker')}
            className="hover:text-[#FF8C00]"
          >
            Policy Checker
          </button>
          <button
            type="button"
            onClick={() => navigate('calculator')}
            className="hover:text-[#FF8C00]"
          >
            Fine Calculator
          </button>
          <button
            type="button"
            onClick={() => navigate('truth-table')}
            className="hover:text-[#FF8C00]"
          >
            Truth Table
          </button>
          <button
            type="button"
            onClick={() => navigate('rules')}
            className="hover:text-[#FF8C00]"
          >
            Policy Rules
          </button>
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="hover:text-[#FF8C00]"
          >
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => navigate('about')}
            className="hover:text-[#FF8C00]"
          >
            About
          </button>
        </nav>
      </div>
    </footer>
  );
}
