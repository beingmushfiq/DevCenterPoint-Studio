import React from 'react';
import { X, ArrowRight, MessageCircle, Mail, FileText, PlayCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ThemeToggle } from '../ThemeToggle';
import { DevCenterPointLogo } from '../DevCenterPointLogo';
import { BookingCta } from '../BookingCta';
import { useHeaderData, useHeaderDrawerLinks, type NavLink } from './useHeaderData';

interface HeaderMobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (href: string) => void;
  onOpenSandbox?: () => void;
  isMuted?: boolean;
  onToggleSound?: () => void;
}

export const HeaderMobileDrawer: React.FC<HeaderMobileDrawerProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenSandbox,
}) => {
  const header = useHeaderData();
  const drawerLinks = useHeaderDrawerLinks();

  const renderLink = (item: NavLink) => (
    <a
      key={`${item.label}-${item.href}`}
      href={item.href}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(item.href);
      }}
      className="w-full text-left px-3.5 py-3 rounded-2xl hover:bg-[var(--bg-subtle)] transition-colors flex items-center justify-between group"
    >
      <div>
        <div className="text-base font-semibold text-[#19232D] dark:text-[#E9E3D8] group-hover:text-[#2E4AF9] dark:group-hover:text-[#59BFD1] transition-colors">
          {item.label}
        </div>
        {item.note && (
          <div className="text-xs text-[#64748B] dark:text-[#8392A5] mt-0.5">{item.note}</div>
        )}
      </div>
      <ArrowRight className="w-4 h-4 text-[#64748B] group-hover:translate-x-0.5 group-hover:text-[#2E4AF9] dark:group-hover:text-[#59BFD1] transition-all shrink-0" />
    </a>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end print:hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#000F26]/50 backdrop-blur-xs cursor-pointer"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            aria-label="Mobile Navigation"
            className="relative w-full sm:w-96 max-w-full h-full bg-white dark:bg-[#000F26] text-[#19232D] dark:text-[#E9E3D8] border-l hairline-border shadow-2xl p-6 flex flex-col justify-between overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-4 border-b hairline-border">
              <DevCenterPointLogo variant="compact" size="sm" showTagline={false} />
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full hover:bg-[var(--bg-subtle)] text-[#64748B] hover:text-[#19232D] dark:hover:text-[#E9E3D8] transition-colors cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-6 space-y-5 flex-1">
              <div className="space-y-1">{drawerLinks.map(renderLink)}</div>

              <div className="amber-rule" />

              <div className="space-y-2.5">
                <a
                  href="/#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onClose();
                    onNavigate('/#contact');
                  }}
                  className="w-full px-4 py-3.5 rounded-full bg-[#2E4AF9] hover:bg-[#223CE0] text-white font-semibold text-sm flex items-center justify-between transition-colors shadow-xs"
                >
                  <span>Start a Project</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                {header.showBooking && (
                  <BookingCta
                    url={header.bookingUrl}
                    label={header.bookingLabel}
                    variant="secondary"
                    size="lg"
                    className="w-full justify-center"
                  />
                )}

                <a
                  href="/company-profile"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/company-profile');
                  }}
                  className="w-full px-4 py-3 rounded-2xl border hairline-border bg-[var(--bg-subtle)] text-[#19232D] dark:text-[#E9E3D8] text-sm font-semibold flex items-center justify-between hover:border-[#2E4AF9]/40 transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#D99B54]" />
                    Company Profile (PDF)
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#64748B]" />
                </a>

                {onOpenSandbox && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenSandbox();
                    }}
                    className="w-full px-4 py-3 rounded-2xl border hairline-border bg-transparent text-left flex items-center justify-between cursor-pointer hover:border-[#59BFD1]/50 transition-colors"
                  >
                    <span className="inline-flex items-center gap-2 text-sm font-medium text-[#475569] dark:text-[#B8C2CC]">
                      <PlayCircle className="w-4 h-4 text-[#59BFD1]" />
                      Try Live Software Demos
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#64748B]" />
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t hairline-border">
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <a
                  href={header.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-2xl border hairline-border bg-[var(--bg-subtle)] text-[#19232D] dark:text-[#E9E3D8] flex items-center gap-2 font-medium hover:border-[#59BFD1]/50 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#59BFD1] shrink-0" />
                  <div className="min-w-0">
                    <span className="block text-[11px] text-[#64748B] dark:text-[#8392A5]">WhatsApp</span>
                    <span className="truncate block">{header.whatsappLabel}</span>
                  </div>
                </a>

                <a
                  href={header.emailUrl}
                  className="p-3 rounded-2xl border hairline-border bg-[var(--bg-subtle)] text-[#19232D] dark:text-[#E9E3D8] flex items-center gap-2 font-medium hover:border-[#2E4AF9]/40 transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#2E4AF9] dark:text-[#59BFD1] shrink-0" />
                  <div className="min-w-0">
                    <span className="block text-[11px] text-[#64748B] dark:text-[#8392A5]">Email</span>
                    <span className="truncate block">{header.emailLabel}</span>
                  </div>
                </a>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-medium text-[#64748B] dark:text-[#8392A5]">Theme</span>
                <ThemeToggle />
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
