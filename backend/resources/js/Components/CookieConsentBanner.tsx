import React, { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useCms } from '../Context/CmsContext';
import { applyConsentState, getStoredConsent } from '../lib/tracking';

export const CookieConsentBanner: React.FC = () => {
  const cms = useCms();
  const isEnabled = cms.getSetting('cookie_consent_enabled', 'false') === 'true';
  const title = cms.getSetting('cookie_consent_title', 'Cookie & Analytics Preferences');
  const message = cms.getSetting(
    'cookie_consent_message',
    'We use privacy-conscious analytics to measure site performance and improve engineering inquiries.'
  );
  const privacyUrl = cms.getSetting('cookie_consent_privacy_url', '');

  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isEnabled) return;
    const existing = getStoredConsent();
    if (!existing) {
      setVisible(true);
    }
  }, [isEnabled]);

  if (!isEnabled || !visible) {
    return null;
  }

  const handleDecision = (granted: boolean) => {
    applyConsentState(granted);
    setVisible(false);
  };

  return (
    <aside
      aria-label="Cookie and Analytics Consent"
      className="fixed bottom-16 md:bottom-5 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-50 rounded-2xl bg-white/95 dark:bg-[#0d111a]/95 backdrop-blur-xl border border-slate-200 dark:border-white/15 shadow-2xl p-4 sm:p-5 text-slate-900 dark:text-slate-100"
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-[#2E4AF9]/10 text-[#2E4AF9] dark:text-[#59BFD1]">
            <ShieldCheck className="w-4 h-4" />
          </span>
          <h2 className="text-xs sm:text-sm font-bold tracking-tight">{title}</h2>
        </div>
        <button
          type="button"
          onClick={() => handleDecision(false)}
          aria-label="Dismiss and keep essential only"
          className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-lg cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
        {message}
        {privacyUrl && (
          <>
            {' '}
            <a
              href={privacyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 underline hover:opacity-80"
            >
              Privacy Policy
            </a>
          </>
        )}
      </p>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => handleDecision(false)}
          className="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => handleDecision(true)}
          className="px-4 py-2 rounded-full text-xs font-semibold bg-[#2E4AF9] hover:bg-[#223CE0] text-white shadow-sm transition-colors cursor-pointer"
        >
          Accept Analytics
        </button>
      </div>
    </aside>
  );
};
