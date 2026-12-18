import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { subscribeToNewsletter } from '../lib/firebase';
import { generateEventId, trackSubscribe } from '../lib/tracking';
import { useCms } from '../Context/CmsContext';

interface NewsletterContent {
  headline?: string;
  description?: string;
  buttonLabel?: string;
}

const DEFAULT_NEWSLETTER: NewsletterContent = {
  headline: 'Stay updated with practical software guides.',
  description: 'Occasional notes on business automation, project lessons, and studio updates. Unsubscribe anytime.',
  buttonLabel: 'Subscribe',
};

interface NewsletterSignupProps {
  variant?: 'standalone' | 'embedded';
  className?: string;
}

export const NewsletterSignup: React.FC<NewsletterSignupProps> = ({ className = '' }) => {
  const cms = useCms();
  const content = cms.getSectionBlock<NewsletterContent>('newsletter', 'content', DEFAULT_NEWSLETTER);

  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('error');
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setStatus('loading');
    setErrorMessage('');
    try {
      const eventId = generateEventId();
      await subscribeToNewsletter(trimmed, 'homepage_newsletter', eventId);
      trackSubscribe(eventId);
      setStatus('success');
      setEmail('');
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(err?.response?.data?.message || 'Unable to subscribe right now. Please try again.');
    }
  };

  return (
    <section
      id="newsletter"
      className={`py-14 sm:py-16 bg-[var(--bg-canvas)] border-t hairline-border ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="text-xl sm:text-2xl font-bold text-[#19232D] dark:text-[#E9E3D8]">
              {content.headline || DEFAULT_NEWSLETTER.headline}
            </h2>
            <p className="text-sm text-[#475569] dark:text-[#B8C2CC]">
              {content.description || DEFAULT_NEWSLETTER.description}
            </p>
          </div>

          <div className="w-full lg:w-auto lg:min-w-[380px]">
            {status === 'success' ? (
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#0E8345] dark:text-[#59BFD1]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>You are subscribed. Thank you!</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-2">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    aria-label="Email address"
                    className="flex-1 min-w-0 px-4 py-3 rounded-full bg-[var(--bg-subtle)] border hairline-border text-sm text-[#19232D] dark:text-[#E9E3D8] placeholder-[#64748B] focus:outline-none focus:border-[#2E4AF9]"
                  />
                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="editorial-btn-primary px-6 py-3 rounded-full text-sm inline-flex items-center justify-center gap-2 cursor-pointer shrink-0 disabled:opacity-60"
                  >
                    {status === 'loading' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <span>{content.buttonLabel || DEFAULT_NEWSLETTER.buttonLabel}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>

                {status === 'error' && (
                  <p className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 px-2">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errorMessage}</span>
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
