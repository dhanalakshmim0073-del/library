import { useState } from 'react';
import { BookOpenCheck, LogOut, Menu, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PageView } from '../types/library';

const NAV_ITEMS: { id: PageView; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'checker', label: 'Policy Checker' },
  { id: 'calculator', label: 'Fine Calculator' },
  { id: 'truth-table', label: 'Truth Table' },
  { id: 'rules', label: 'Policy Rules' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'about', label: 'About' },
];

export function Navbar() {
  const { currentPage, navigate, session, logoutUser } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: PageView) => {
    navigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/10 bg-[#171717]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Title + Logo */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF8C00]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FF8C00] text-[#0B0B0B]">
            <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-display text-base font-bold tracking-tight text-white sm:text-lg">
            Library Fines Policy Checker
          </span>
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-5"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-2 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF8C00] ${
                  active
                    ? 'text-[#FF8C00]'
                    : 'text-[#BDBDBD] hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-[#FF8C00]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Auth Action */}
        <div className="flex items-center gap-3 shrink-0">
          {session ? (
            <div className="hidden sm:flex items-center gap-3">
              <span className="text-xs text-[#BDBDBD] whitespace-nowrap shrink-0 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-[#FF8C00]" aria-hidden="true" />
                <span className="max-w-[140px] truncate text-white font-medium">
                  {session.fullName}
                </span>
              </span>
              <button
                type="button"
                onClick={logoutUser}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0B0B0B] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-[#FF8C00] hover:text-[#FF8C00] whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Logout
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('auth')}
              className={`hidden sm:inline-flex items-center justify-center rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF8C00] ${
                currentPage === 'auth'
                  ? 'bg-white text-[#0B0B0B]'
                  : 'bg-[#FF8C00] text-[#0B0B0B] hover:bg-[#ff9e26]'
              }`}
            >
              Login / Register
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#0B0B0B] text-white lg:hidden hover:border-[#FF8C00]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#171717] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#FF8C00]/15 text-[#FF8C00]'
                      : 'text-[#BDBDBD] hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span className="text-xs font-mono">Active</span>}
                </button>
              );
            })}

            <div className="mt-3 border-t border-white/10 pt-3">
              {session ? (
                <div className="flex items-center justify-between px-2">
                  <div className="text-xs text-[#BDBDBD]">
                    Signed in as <span className="font-semibold text-white">{session.fullName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      logoutUser();
                      setMobileOpen(false);
                    }}
                    className="rounded-lg border border-white/15 bg-[#0B0B0B] px-3 py-2 text-xs font-semibold text-white hover:border-[#FF8C00]"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleNav('auth')}
                  className="w-full rounded-lg bg-[#FF8C00] px-4 py-2.5 text-center text-sm font-semibold text-[#0B0B0B] hover:bg-[#ff9e26]"
                >
                  Login / Register
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
