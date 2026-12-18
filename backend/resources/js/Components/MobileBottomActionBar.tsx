import React, { useState, useEffect } from 'react';
import { ArrowUpRight, MessageCircle, Calendar } from 'lucide-react';
import { useCms } from '../Context/CmsContext';
import { trackContactWhatsApp, trackScheduleBooking } from '../lib/tracking';

interface MobileBottomActionBarProps {
  onOpenSandbox?: () => void;
}

export const MobileBottomActionBar: React.FC<MobileBottomActionBarProps> = () => {
  const cms = useCms();
  const [visible, setVisible] = useState(true);

  const bookingUrl = cms.getSetting('booking_url', 'https://cal.com/devcenterpoint');
  const rawPhone = cms.getSetting('whatsapp_number', '+880 1614-430525');
  const whatsappNumber = rawPhone.replace(/[^0-9]/g, '');
  const whatsappMessage = encodeURIComponent(
    cms.getSetting('whatsapp_prefill_message', "Hi DevCenterPoint, I'd like to discuss a software project.")
  );

  useEffect(() => {
    const handleScroll = () => {
      const contactEl = document.getElementById('contact');
      if (contactEl) {
        const rect = contactEl.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.75 && rect.bottom > 0) {
          setVisible(false);
          return;
        }
      }
      setVisible(true);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToContact = () => {
    const elem = document.getElementById('contact');
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.location.href = '/#contact';
    }
  };

  if (!visible) return null;

  return (
    <nav
      aria-label="Mobile Quick Actions"
      className="md:hidden fixed bottom-3 inset-x-3 z-40 pointer-events-none print:hidden"
    >
      <div className="max-w-md mx-auto pointer-events-auto p-1.5 rounded-full glass-panel shadow-xl flex items-center justify-between gap-1.5">
        <a
          href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackContactWhatsApp('mobile_bottom_bar')}
          className="flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[var(--bg-subtle)] text-[#19232D] dark:text-[#E9E3D8] border hairline-border text-xs font-semibold transition-all active:scale-95 whitespace-nowrap"
        >
          <MessageCircle className="w-3.5 h-3.5 text-[#59BFD1] shrink-0" />
          <span>WhatsApp</span>
        </a>

        {bookingUrl && (
          <a
            href={bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackScheduleBooking('mobile_bottom_bar')}
            className="flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[var(--bg-subtle)] text-[#19232D] dark:text-[#E9E3D8] border hairline-border text-xs font-semibold transition-all active:scale-95 whitespace-nowrap"
          >
            <Calendar className="w-3.5 h-3.5 text-[#D99B54] shrink-0" />
            <span>Book Call</span>
          </a>
        )}

        <button
          type="button"
          onClick={scrollToContact}
          className="flex-1 min-w-0 editorial-btn-primary inline-flex items-center justify-center gap-1 px-3 py-2.5 text-xs active:scale-95 transition-all cursor-pointer whitespace-nowrap rounded-full"
        >
          <span>Start Project</span>
          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
        </button>
      </div>
    </nav>
  );
};
