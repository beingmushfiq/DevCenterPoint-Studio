import React from 'react';
import { ArrowUp, Mail, MapPin, Phone, Calendar, FileText } from 'lucide-react';
import { DevCenterPointLogo } from '../DevCenterPointLogo';
import { SocialIcon } from '../SocialIcons';
import { useFooterData } from './useFooterData';

export const FooterFourColumn: React.FC = () => {
  const footer = useFooterData();

  return (
    <footer className="bg-[var(--bg-canvas)] text-[#19232D] dark:text-[#E9E3D8] border-t hairline-border font-sans pt-16 pb-28 md:pb-14 relative transition-colors duration-300 print:hidden">
      <div className="amber-rule absolute top-0 inset-x-0" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b hairline-border">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-5">
            <DevCenterPointLogo variant="horizontal" size="md" showTagline={false} />

            <p className="text-sm text-[#475569] dark:text-[#B8C2CC] leading-relaxed max-w-sm">
              {footer.bio}
            </p>

            <p className="text-xs font-medium text-[#64748B] dark:text-[#8392A5]">
              Business automation · Custom software · Intelligent systems.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {footer.showBooking && (
                <a
                  href={footer.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{footer.bookingLabel}</span>
                </a>
              )}

              <a
                href="/company-profile"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border hairline-border bg-[var(--bg-subtle)] text-[#19232D] dark:text-[#E9E3D8] hover:border-[#D99B54] text-xs font-semibold transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-[#D99B54]" />
                <span>Company Profile</span>
              </a>
            </div>
          </div>

          {/* Sitemap Columns */}
          {footer.columns.map((column) => (
            <div key={column.title} className="md:col-span-2 space-y-3.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#19232D] dark:text-[#E9E3D8]">
                {column.title}
              </div>
              <ul className="space-y-2.5 text-sm text-[#475569] dark:text-[#B8C2CC]">
                {column.links.map((link) => (
                  <li key={`${link.label}-${link.href}`}>
                    <a
                      href={link.href}
                      className="hover:text-[#2E4AF9] dark:hover:text-[#59BFD1] transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Direct Contact */}
          <div className="md:col-span-4 space-y-3.5 text-sm text-[#475569] dark:text-[#B8C2CC]">
            <div className="text-xs font-bold uppercase tracking-wider text-[#19232D] dark:text-[#E9E3D8]">
              Contact
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#59BFD1] shrink-0 mt-0.5" />
              <span>{footer.address}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#2E4AF9] dark:text-[#59BFD1] shrink-0" />
              <a
                href={`mailto:${footer.contactEmail}`}
                className="hover:text-[#2E4AF9] dark:hover:text-[#59BFD1] transition-colors"
              >
                {footer.contactEmail}
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#D99B54] shrink-0" />
              <a
                href={footer.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#2E4AF9] dark:hover:text-[#59BFD1] transition-colors"
              >
                {footer.contactPhone} (WhatsApp)
              </a>
            </div>

            {footer.socialNetwork.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-3">
                {footer.socialNetwork.map((channel) => (
                  <a
                    key={channel.name}
                    href={channel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={channel.name}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border hairline-border bg-[var(--bg-subtle)] text-xs font-medium text-[#475569] dark:text-[#B8C2CC] hover:text-[#2E4AF9] dark:hover:text-[#59BFD1] hover:border-[#2E4AF9]/40 transition-colors"
                  >
                    <SocialIcon name={channel.platform} className="w-3.5 h-3.5" />
                    <span>{channel.name}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B] dark:text-[#8392A5]">
          <div>
            {footer.copyrightText || `© ${new Date().getFullYear()} ${footer.brandName}. All rights reserved.`}
          </div>

          <div className="text-[#475569] dark:text-[#B8C2CC] font-medium">
            {footer.tagline}
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border hairline-border bg-[var(--bg-subtle)] text-[#19232D] dark:text-[#E9E3D8] hover:border-[#2E4AF9] hover:text-[#2E4AF9] dark:hover:text-[#59BFD1] transition-colors font-semibold cursor-pointer"
            aria-label="Back to top"
          >
            <span>Top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
