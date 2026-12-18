import React from 'react';
import { router } from '@inertiajs/react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { ThemeToggle } from '../ThemeToggle';
import { DevCenterPointLogo } from '../DevCenterPointLogo';
import { HeaderMobileDrawer } from './HeaderMobileDrawer';
import { useHeaderData } from './useHeaderData';
import { useHeaderBehavior } from './useHeaderBehavior';

interface HeaderPresetProps {
  onOpenSandbox?: () => void;
}

export const HeaderGlassPill: React.FC<HeaderPresetProps> = ({ onOpenSandbox }) => {
  const header = useHeaderData();
  const { scrolled, menuOpen, setMenuOpen, activeSection, handleNavClick } = useHeaderBehavior();

  return (
    <>
      <header
        className={`fixed top-3 sm:top-5 left-1/2 -translate-x-1/2 z-40 w-[94%] sm:w-[95%] max-w-6xl rounded-full studio-nav-bar px-4 sm:px-5 py-2 transition-all duration-300 print:hidden ${
          scrolled
            ? 'shadow-lg shadow-[#000F26]/8 dark:shadow-black/50'
            : ''
        }`}
      >
        <div className="flex items-center justify-between gap-4 h-10">
          {/* Brand Logo */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              if (window.location.pathname === '/') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              } else {
                router.visit('/');
              }
            }}
            className="flex items-center group transition-transform active:scale-98 shrink-0"
            aria-label={`${header.brandName} Home`}
          >
            <DevCenterPointLogo variant="horizontal" size="sm" showTagline={false} />
          </a>

          {/* Streamlined Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1 text-sm font-medium"
          >
            {header.navLinks.map((link) => {
              const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
              const anchor = link.href.replace(/^\/?#/, '');
              const isHashActive = anchor !== link.href && activeSection === anchor && pathname === '/';
              const isPathActive =
                link.href !== '/' && !link.href.includes('#') && pathname.startsWith(link.href);
              const isActive = isHashActive || isPathActive;

              return (
                <a
                  key={`${link.label}-${link.href}`}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.href);
                  }}
                  className={`px-3.5 py-1.5 rounded-full transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[var(--accent-subtle)] text-[#2E4AF9] dark:text-[#59BFD1] font-semibold'
                      : 'text-[#475569] dark:text-[#B8C2CC] hover:text-[#19232D] dark:hover:text-[#E9E3D8]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Clean Action Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle className="shrink-0" />

            <a
              href="/#contact"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('/#contact');
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2E4AF9] hover:bg-[#223CE0] text-white text-xs font-semibold transition-all active:scale-95 shadow-xs whitespace-nowrap"
            >
              <span>Start a Project</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden flex items-center justify-center w-9 h-9 rounded-full border hairline-border bg-[var(--bg-surface-solid)] text-[#19232D] dark:text-[#E9E3D8] cursor-pointer transition-colors shrink-0 active:scale-95"
              aria-label={menuOpen ? 'Close Menu' : 'Open Menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <HeaderMobileDrawer
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigate={handleNavClick}
        onOpenSandbox={onOpenSandbox}
      />
    </>
  );
};
