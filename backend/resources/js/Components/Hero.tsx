import React from 'react';
import {
  ArrowUpRight,
  Workflow,
  AppWindow,
  Sparkles,
  PlayCircle,
  Calendar,
  MessageCircle,
  FileText,
} from 'lucide-react';
import { HeroVideoCard } from './HeroVideoCard';
import { useCms } from '../Context/CmsContext';
import { trackContactWhatsApp, trackScheduleBooking } from '../lib/tracking';
import { scrollToTarget } from '../lib/lenis';

interface HeroProps {
  onOpenSandbox?: () => void;
}

const CORE_PILLARS = [
  {
    icon: Workflow,
    title: 'Business Automation',
    description:
      'Replace repetitive spreadsheets, manual order tracking, and scattered chat threads with reliable, connected workflows.',
    accent: 'text-[#2E4AF9] dark:text-[#59BFD1]',
  },
  {
    icon: AppWindow,
    title: 'Custom Software',
    description:
      'Web portals, inventory tools, and management systems shaped around how your team actually works—with full ownership.',
    accent: 'text-[#59BFD1]',
  },
  {
    icon: Sparkles,
    title: 'Intelligent Systems',
    description:
      'Practical AI assistants, document processing, and clear operational insights designed for everyday business decisions.',
    accent: 'text-[#D99B54]',
  },
];

export const Hero: React.FC<HeroProps> = ({ onOpenSandbox }) => {
  const cms = useCms();

  const eyebrow = cms.getSetting('hero_badge_text', 'Dhaka, Bangladesh · Serving Global Teams');
  const headlineLine1 = cms.getSetting('hero_headline_line1', 'We turn inefficient business');
  const headlineLine2 = cms.getSetting('hero_headline_line2_gradient', 'processes into software.');
  const thesis = cms.getSetting(
    'hero_thesis_statement',
    'We design and build clear, reliable web systems that replace messy spreadsheets and manual handoffs—tailored to your operations and delivered with 100% ownership.'
  );
  const ctaPrimary = cms.getSetting('hero_cta_primary_text', 'Start a Project');
  const ctaSecondary = cms.getSetting('hero_cta_secondary_text', 'Explore Our Work');

  const rawPhone = cms.getSetting('whatsapp_number', '+880 1614-430525');
  const whatsappNumber = rawPhone.replace(/[^0-9]/g, '');
  const whatsappMessage = encodeURIComponent(
    cms.getSetting('whatsapp_prefill_message', "Hi DevCenterPoint, I'd like to discuss a software project.")
  );
  const bookingUrl = cms.getSetting('booking_url', 'https://cal.com/devcenterpoint');

  const handleNavClick = (target: string) => {
    scrollToTarget(target, { offset: -80, duration: 0.9 });
  };

  return (
    <section
      id="hero"
      className="relative w-full pt-28 sm:pt-36 pb-16 sm:pb-24 overflow-hidden bg-[var(--bg-canvas)] text-[#19232D] dark:text-[#E9E3D8] transition-colors duration-300"
    >
      {/* Subtle Brand Kit architectural grid + soft radial ambiance */}
      <div
        className="absolute inset-0 pointer-events-none z-0 opacity-60 editorial-grid [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_78%)]"
        aria-hidden="true"
      />
      <div
        className="absolute -top-32 right-0 w-[560px] h-[560px] rounded-full bg-[#2E4AF9]/[0.06] dark:bg-[#2E4AF9]/[0.14] blur-3xl pointer-events-none z-0"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-0 left-0 w-[420px] h-[420px] rounded-full bg-[#59BFD1]/[0.06] dark:bg-[#59BFD1]/[0.10] blur-3xl pointer-events-none z-0"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 sm:space-y-18">
        {/* Top Asymmetric Split: Message + Brand-Framed Video Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full glass-panel text-xs font-medium text-[#475569] dark:text-[#B8C2CC]">
              <span className="status-beacon-live shrink-0" />
              <span>{eyebrow}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-bold tracking-[-0.025em] text-[#19232D] dark:text-[#E9E3D8] leading-[1.08] text-balance">
              {headlineLine1}{' '}
              <span className="text-[#2E4AF9] dark:text-[#59BFD1]">{headlineLine2}</span>
            </h1>

            <div className="amber-rule-left w-28" aria-hidden="true" />

            <p className="text-base sm:text-lg text-[#475569] dark:text-[#B8C2CC] leading-relaxed max-w-xl">
              {thesis}
            </p>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleNavClick('#contact')}
                className="editorial-btn-primary px-6 py-3.5 rounded-full text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <span>{ctaPrimary}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <a
                href="/work"
                className="px-6 py-3.5 rounded-full glass-panel text-sm font-semibold text-[#19232D] dark:text-[#E9E3D8] hover:border-[#2E4AF9] dark:hover:border-[#59BFD1] transition-colors inline-flex items-center gap-2"
              >
                <span>{ctaSecondary}</span>
              </a>

              {onOpenSandbox && (
                <button
                  type="button"
                  onClick={onOpenSandbox}
                  className="px-4 py-3.5 rounded-full text-sm font-medium text-[#475569] dark:text-[#B8C2CC] hover:text-[#2E4AF9] dark:hover:text-[#59BFD1] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <PlayCircle className="w-4 h-4 text-[#59BFD1]" />
                  <span>Try Live Demos</span>
                </button>
              )}
            </div>

            {/* Quiet Corporate & Direct Contact Links */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-4 border-t hairline-border text-xs sm:text-sm text-[#64748B] dark:text-[#8392A5]">
              <a
                href="/company-profile"
                className="inline-flex items-center gap-1.5 hover:text-[#19232D] dark:hover:text-[#E9E3D8] transition-colors font-medium"
              >
                <FileText className="w-3.5 h-3.5 text-[#D99B54]" />
                <span>Company Profile (PDF)</span>
              </a>

              {bookingUrl && (
                <a
                  href={bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackScheduleBooking('hero')}
                  className="inline-flex items-center gap-1.5 hover:text-[#19232D] dark:hover:text-[#E9E3D8] transition-colors font-medium"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#2E4AF9] dark:text-[#59BFD1]" />
                  <span>Book a Discovery Call</span>
                </a>
              )}

              {whatsappNumber && (
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackContactWhatsApp('hero')}
                  className="inline-flex items-center gap-1.5 hover:text-[#19232D] dark:hover:text-[#E9E3D8] transition-colors font-medium"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#59BFD1]" />
                  <span>WhatsApp Us</span>
                </a>
              )}
            </div>
          </div>

          {/* Right Column: Brand-Framed Overview Video */}
          <div className="lg:col-span-5 w-full">
            <HeroVideoCard />
          </div>
        </div>

        {/* 3 Core Brand Pillars (from DevCenterPoint_Brand_Kit) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {CORE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="glass-panel rounded-2xl p-6 space-y-3 hover:border-[#2E4AF9]/40 dark:hover:border-[#59BFD1]/40 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-[var(--bg-subtle)] border hairline-border flex items-center justify-center">
                  <Icon className={`w-5 h-5 ${pillar.accent}`} />
                </div>
                <h2 className="text-lg font-bold text-[#19232D] dark:text-[#E9E3D8]">
                  {pillar.title}
                </h2>
                <p className="text-sm text-[#475569] dark:text-[#B8C2CC] leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
