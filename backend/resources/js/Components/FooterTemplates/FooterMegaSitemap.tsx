import React from 'react';
import axios from 'axios';
import { ArrowUp, Mail, MapPin, Phone, Calendar, Send, FileText } from 'lucide-react';
import { DevCenterPointLogo } from '../DevCenterPointLogo';
import { SocialIcon } from '../SocialIcons';
import { useFooterData } from './useFooterData';

export const FooterMegaSitemap: React.FC = () => {
  const footer = useFooterData();
  const [email, setEmail] = React.useState('');
  const [status, setStatus] = React.useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('loading');
    try {
      await axios.post('/newsletter/subscribe', { email: email.trim(), source: 'footer' });
      setStatus('success');
      setEmail('');
    } catch {
      setStatus('error');
    }
  };

  return (
    <footer className="bg-[var(--bg-canvas)] text-[#19232D] dark:text-[#E9E3D8] border-t hairline-border font-sans pt-16 pb-24 md:pb-14 relative transition-colors duration-300 print:hidden">
      <div className="amber-rule absolute top-0 inset-x-0" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 pb-12 border-b hairline-border">
          <div className="space-y-4">
            <DevCenterPointLogo variant="horizontal" size="md" showTagline={false} />
            <p className="text-sm text-[#475569] dark:text-[#B8C2CC] leading-relaxed max-w-sm">
              {footer.bio}
            </p>
            <a
              href="/company-profile"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#2E4AF9] dark:text-[#59BFD1] hover:underline"
            >
              <FileText className="w-3.5 h-3.5 text-[#D99B54]" />
              <span>View Company Profile (ATS / PDF)</span>
            </a>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#19232D] dark:text-[#E9E3D8]">
              Schedule a Conversation
            </div>
            <p className="text-sm text-[#475569] dark:text-[#B8C2CC] leading-relaxed">
              Speak directly with our team about automating your workflow or building custom software.
            </p>
            {footer.showBooking && (
              <a
                href={footer.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs"
              >
                <Calendar className="w-4 h-4" />
                <span>{footer.bookingLabel}</span>
              </a>
            )}
          </div>

          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#19232D] dark:text-[#E9E3D8]">
              Monthly Updates
            </div>
            <p className="text-sm text-[#475569] dark:text-[#B8C2CC] leading-relaxed">
              Occasional notes on software strategy and lessons from real projects.
            </p>
            {status === 'success' ? (
              <p className="text-sm font-semibold text-[#0E8345] dark:text-[#59BFD1]">
                Thank you for subscribing.
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="flex items-center gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="flex-1 min-w-0 px-3.5 py-2 rounded-full bg-[var(--bg-subtle)] border hairline-border text-sm text-[#19232D] dark:text-[#E9E3D8] placeholder-[#64748B] focus:outline-none focus:border-[#2E4AF9]"
                />
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="editorial-btn-primary p-2.5 rounded-full cursor-pointer shrink-0 disabled:opacity-60"
                  aria-label="Subscribe"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
            {status === 'error' && (
              <p className="text-xs text-red-600 dark:text-red-400">Could not subscribe right now. Please try again.</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 py-12">
          {footer.columns.map((column) => (
            <div key={column.title} className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#19232D] dark:text-[#E9E3D8]">
                {column.title}
              </div>
              <ul className="space-y-2 text-sm text-[#475569] dark:text-[#B8C2CC]">
                {column.links.map((link) => (
                  <li key={`${link.label}-${link.href}`}>
                    <a href={link.href} className="hover:text-[#2E4AF9] dark:hover:text-[#59BFD1] transition-colors">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#19232D] dark:text-[#E9E3D8]">
              Live Systems
            </div>
            <ul className="space-y-2 text-sm text-[#475569] dark:text-[#B8C2CC]">
              {footer.ecosystemLinks.map((link) => (
                <li key={`${link.label}-${link.href}`}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#2E4AF9] dark:hover:text-[#59BFD1] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 text-sm text-[#475569] dark:text-[#B8C2CC]">
            <div className="text-xs font-bold uppercase tracking-wider text-[#19232D] dark:text-[#E9E3D8]">
              Contact
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#59BFD1] shrink-0 mt-0.5" />
              <span>{footer.address}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#2E4AF9] dark:text-[#59BFD1] shrink-0" />
              <a href={`mailto:${footer.contactEmail}`} className="hover:text-[#2E4AF9] dark:hover:text-[#59BFD1] transition-colors">
                {footer.contactEmail}
              </a>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#D99B54] shrink-0" />
              <a href={footer.whatsappUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#2E4AF9] dark:hover:text-[#59BFD1] transition-colors">
                {footer.contactPhone}
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t hairline-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B] dark:text-[#8392A5]">
          <div>
            {footer.copyrightText || `© ${new Date().getFullYear()} ${footer.brandName}. All rights reserved.`}
          </div>

          <div className="flex items-center gap-2">
            {footer.socialNetwork.map((channel) => (
              <a
                key={channel.name}
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={channel.name}
                className="p-2 rounded-full border hairline-border bg-[var(--bg-subtle)] text-[#475569] dark:text-[#B8C2CC] hover:text-[#2E4AF9] dark:hover:text-[#59BFD1] transition-colors"
              >
                <SocialIcon name={channel.platform} className="w-3.5 h-3.5" />
              </a>
            ))}

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="p-2 rounded-full border hairline-border bg-[var(--bg-subtle)] text-[#475569] dark:text-[#B8C2CC] hover:bg-[#2E4AF9] hover:text-white transition-colors cursor-pointer"
              aria-label="Scroll to top"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
