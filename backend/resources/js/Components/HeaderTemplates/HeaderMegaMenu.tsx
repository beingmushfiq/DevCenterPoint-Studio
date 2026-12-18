import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Menu, X, ArrowUpRight, ChevronDown } from 'lucide-react';
import { ThemeToggle } from '../ThemeToggle';
import { DevCenterPointLogo } from '../DevCenterPointLogo';
import { HeaderMobileDrawer } from './HeaderMobileDrawer';
import { useHeaderData, type NavLink } from './useHeaderData';
import { useHeaderBehavior } from './useHeaderBehavior';

interface HeaderPresetProps {
  onOpenSandbox?: () => void;
}

interface MegaNavLink extends NavLink {
  children?: NavLink[];
}

export const HeaderMegaMenu: React.FC<HeaderPresetProps> = ({ onOpenSandbox }) => {
  const header = useHeaderData();
  const { scrolled, menuOpen, setMenuOpen, handleNavClick } = useHeaderBehavior();
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const navLinks = header.navLinks as MegaNavLink[];

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 border-b print:hidden ${
          scrolled
            ? 'bg-white/92 dark:bg-[#000F26]/92 backdrop-blur-md border-[var(--border-hairline)] shadow-sm'
            : 'bg-transparent border-transparent'
        }`}
      >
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

            <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1 text-sm font-medium">
              {navLinks.map((link) => {
                const hasChildren = !!link.children && link.children.length > 0;
                const isOpen = openMenu === link.label;

                return (
                  <div
                    key={`${link.label}-${link.href}`}
                    className="relative"
                    onMouseEnter={() => hasChildren && setOpenMenu(link.label)}
                    onMouseLeave={() => hasChildren && setOpenMenu(null)}
                  >
                    <a
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(link.href);
                      }}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-[#475569] dark:text-[#B8C2CC] hover:text-[#19232D] dark:hover:text-[#E9E3D8] hover:bg-[var(--bg-subtle)] transition-colors whitespace-nowrap"
                      aria-haspopup={hasChildren || undefined}
                      aria-expanded={hasChildren ? isOpen : undefined}
                    >
                      <span>{link.label}</span>
                      {hasChildren && (
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      )}
                    </a>

                    {hasChildren && isOpen && (
                      <div className="absolute left-0 top-full pt-2 w-72">
                        <div className="glass-panel rounded-2xl p-2 space-y-1">
                          {link.children!.map((child) => (
                            <a
                              key={`${child.label}-${child.href}`}
                              href={child.href}
                              onClick={(e) => {
                                e.preventDefault();
                                setOpenMenu(null);
                                handleNavClick(child.href);
                              }}
                              className="block w-full text-left px-3 py-2.5 rounded-xl hover:bg-[var(--bg-subtle)] transition-colors"
                            >
                              <div className="text-sm font-semibold text-[#19232D] dark:text-[#E9E3D8]">
                                {child.label}
                              </div>
                              {child.note && (
                                <div className="text-xs text-[#64748B] dark:text-[#8392A5]">
                                  {child.note}
                                </div>
                              )}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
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
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2E4AF9] hover:bg-[#223CE0] text-white text-xs font-semibold transition-colors whitespace-nowrap"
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
