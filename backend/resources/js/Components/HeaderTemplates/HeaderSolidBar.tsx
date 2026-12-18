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

export const HeaderSolidBar: React.FC<HeaderPresetProps> = ({ onOpenSandbox }) => {
  const header = useHeaderData();
  const { menuOpen, setMenuOpen, activeSection, handleNavClick } = useHeaderBehavior();

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 bg-white/92 dark:bg-[#000F26]/92 backdrop-blur-md border-b hairline-border print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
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
              className="flex items-center shrink-0"
              aria-label={`${header.brandName} Home`}
            >
              <DevCenterPointLogo variant="horizontal" size="sm" showTagline={false} />
            </a>

            <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6 text-sm font-medium">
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
                    className={`transition-colors py-1 border-b-2 whitespace-nowrap ${
                      isActive
                        ? 'text-[#2E4AF9] dark:text-[#59BFD1] border-[#2E4AF9] dark:border-[#59BFD1] font-semibold'
                        : 'text-[#475569] dark:text-[#B8C2CC] border-transparent hover:text-[#19232D] dark:hover:text-[#E9E3D8]'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <ThemeToggle />

              <a
                href="/#contact"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('/#contact');
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2E4AF9] hover:bg-[#223CE0] text-white text-xs font-semibold whitespace-nowrap transition-colors"
              >
                <span>Start a Project</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>

              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border hairline-border bg-[var(--bg-surface-solid)] text-[#19232D] dark:text-[#E9E3D8] transition-colors cursor-pointer lg:hidden"
                aria-label={menuOpen ? 'Close Menu' : 'Open Menu'}
                aria-expanded={menuOpen}
              >
                {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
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
