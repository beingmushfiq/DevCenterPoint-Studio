import React, { useState } from 'react';
import {
  Send,
  CheckCircle2,
  AlertCircle,
  Calendar,
  MessageCircle,
  Mail,
  Copy,
  Check,
  ShieldCheck,
  Clock,
  FileText,
} from 'lucide-react';
import { submitProjectInquiry } from '../lib/firebase';
import { generateEventId, trackContactWhatsApp, trackLead, trackScheduleBooking } from '../lib/tracking';
import { useCms } from '../Context/CmsContext';

const PROJECT_OPTIONS = [
  'Business Process Automation',
  'Custom Web Portal or ERP',
  'Online Store & Payments',
  'Healthcare or Booking System',
  'AI Assistant or Document Tool',
  'Mobile or Customer App',
];

const TIMELINE_OPTIONS = [
  'As soon as possible',
  '1 – 2 months',
  '2 – 4 months',
  'Flexible / Exploring options',
];

const BUDGET_OPTIONS = [
  'Under $2,500',
  '$2,500 – $7,500',
  '$7,500 – $15,000',
  '$15,000+',
  'Flexible / Need an estimate',
];

interface InquiryHeader {
  badge?: string;
  headline?: string;
  description?: string;
}

const DEFAULT_HEADER: InquiryHeader = {
  badge: 'Start a Conversation',
  headline: 'Tell us what you want to simplify or build.',
  description:
    'Share a short overview in plain English—no technical specification required. We reply directly with clear next steps.',
};

export const ProjectInquiryBuilder: React.FC = () => {
  const cms = useCms();
  const header = cms.getSectionBlock<InquiryHeader>('inquiry', 'header', DEFAULT_HEADER);

  const contactEmail = cms.getSetting('contact_email', 'hello@devcenterpoint.com');
  const rawPhone = cms.getSetting('whatsapp_number', '+880 1614-430525');
  const whatsappNumber = rawPhone.replace(/[^0-9]/g, '');
  const whatsappMessage = encodeURIComponent(
    cms.getSetting('whatsapp_prefill_message', "Hi DevCenterPoint, I'd like to discuss a software project.")
  );
  const bookingUrl = cms.getSetting('booking_url', 'https://cal.com/devcenterpoint');

  const [projectType, setProjectType] = useState<string>(PROJECT_OPTIONS[0]);
  const [timeline, setTimeline] = useState<string>(TIMELINE_OPTIONS[1]);
  const [budgetRange, setBudgetRange] = useState<string>(BUDGET_OPTIONS[4]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [referenceNumber, setReferenceNumber] = useState<string | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim()) {
      setError('Please enter your name and work email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const eventId = generateEventId();
      const result = await submitProjectInquiry(
        {
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          projectType,
          timeline,
          budgetRange,
          description: description.trim(),
          selectedTech: [],
        },
        eventId
      );

      trackLead(eventId, {
        projectType,
        budgetRange,
      });

      setReferenceNumber(result.referenceNumber);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        'Could not send your message right now. Please try email or WhatsApp below.';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyRef = () => {
    if (!referenceNumber || !navigator.clipboard) return;
    navigator.clipboard.writeText(referenceNumber);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  return (
    <section
      id="contact"
      className="py-20 sm:py-28 bg-[var(--bg-canvas)] text-[#19232D] dark:text-[#E9E3D8] border-t hairline-border relative transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Direct Info & Trust */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#D99B54]">
                {header.badge || DEFAULT_HEADER.badge}
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#19232D] dark:text-[#E9E3D8] leading-tight">
                {header.headline || DEFAULT_HEADER.headline}
              </h2>
              <p className="text-base text-[#475569] dark:text-[#B8C2CC] leading-relaxed">
                {header.description || DEFAULT_HEADER.description}
              </p>
            </div>

            <div className="space-y-3 text-sm text-[#475569] dark:text-[#B8C2CC]">
              <div className="flex items-start gap-3">
                <Clock className="w-4.5 h-4.5 text-[#59BFD1] shrink-0 mt-0.5" />
                <span>Direct response from our founder and lead architect within one business day.</span>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-4.5 h-4.5 text-[#2E4AF9] dark:text-[#59BFD1] shrink-0 mt-0.5" />
                <span>All project inquiries are kept strictly confidential (NDA available on request).</span>
              </div>
              <div className="flex items-start gap-3">
                <FileText className="w-4.5 h-4.5 text-[#D99B54] shrink-0 mt-0.5" />
                <span>
                  Need a document for internal review?{' '}
                  <a href="/company-profile" className="text-[#2E4AF9] dark:text-[#59BFD1] font-semibold hover:underline">
                    Open Company Profile (PDF)
                  </a>
                </span>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-[#8392A5]">
                Prefer a Direct Channel?
              </p>

              <div className="space-y-2.5 text-sm">
                {bookingUrl && (
                  <a
                    href={bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackScheduleBooking('contact_section')}
                    className="flex items-center justify-between px-4 py-3 rounded-xl bg-[var(--bg-subtle)] border hairline-border hover:border-[#2E4AF9] transition-colors font-semibold text-[#19232D] dark:text-[#E9E3D8]"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Calendar className="w-4 h-4 text-[#2E4AF9] dark:text-[#59BFD1]" />
                      Book a 20-Minute Call
                    </span>
                    <span className="text-xs text-[#64748B]">Cal.com</span>
                  </a>
                )}

                {whatsappNumber && (
                  <a
                    href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackContactWhatsApp('contact_section')}
                    className="flex items-center justify-between px-4 py-3 rounded-xl bg-[var(--bg-subtle)] border hairline-border hover:border-[#59BFD1] transition-colors font-semibold text-[#19232D] dark:text-[#E9E3D8]"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <MessageCircle className="w-4 h-4 text-[#59BFD1]" />
                      Message on WhatsApp
                    </span>
                    <span className="text-xs text-[#64748B]">{rawPhone}</span>
                  </a>
                )}

                <a
                  href={`mailto:${contactEmail}`}
                  className="flex items-center justify-between px-4 py-3 rounded-xl bg-[var(--bg-subtle)] border hairline-border hover:border-[#D99B54] transition-colors font-semibold text-[#19232D] dark:text-[#E9E3D8]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-[#D99B54]" />
                    Send an Email
                  </span>
                  <span className="text-xs text-[#64748B] truncate ml-2">{contactEmail}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Project Inquiry Form */}
          <div className="lg:col-span-7 glass-panel rounded-2xl p-6 sm:p-9 relative overflow-hidden">
            <div className="amber-rule absolute top-0 inset-x-0" aria-hidden="true" />

            {referenceNumber ? (
              <div className="py-10 text-center space-y-5">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#59BFD1]/15 text-[#0D6E80] dark:text-[#59BFD1] flex items-center justify-center border border-[#59BFD1]/30">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-[#19232D] dark:text-[#E9E3D8]">
                    Thank you — we received your inquiry.
                  </h3>
                  <p className="text-sm text-[#475569] dark:text-[#B8C2CC] max-w-md mx-auto">
                    We will review your details and reply to <strong>{email}</strong> within one business day.
                  </p>
                </div>

                <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[var(--bg-subtle)] border hairline-border text-xs font-mono font-semibold">
                  <span>Ref: {referenceNumber}</span>
                  <button
                    type="button"
                    onClick={handleCopyRef}
                    className="text-[#2E4AF9] dark:text-[#59BFD1] cursor-pointer"
                    aria-label="Copy reference number"
                  >
                    {copiedRef ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setReferenceNumber(null);
                      setDescription('');
                    }}
                    className="text-sm font-semibold text-[#2E4AF9] dark:text-[#59BFD1] hover:underline cursor-pointer"
                  >
                    Send another inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Project Category */}
                <div className="space-y-2.5">
                  <label className="block text-sm font-semibold text-[#19232D] dark:text-[#E9E3D8]">
                    What do you need help with?
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PROJECT_OPTIONS.map((option) => {
                      const active = projectType === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setProjectType(option)}
                          className={`text-left px-4 py-3 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#2E4AF9] text-white border-[#2E4AF9]'
                              : 'bg-[var(--bg-subtle)] text-[#19232D] dark:text-[#E9E3D8] border-[var(--border-hairline)] hover:border-[#2E4AF9]/50'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="inq-name" className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#8392A5]">
                      Your Name *
                    </label>
                    <input
                      id="inq-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-4 py-3 rounded-xl bg-[var(--bg-subtle)] border hairline-border text-sm text-[#19232D] dark:text-[#E9E3D8] placeholder-[#64748B] focus:outline-none focus:border-[#2E4AF9]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="inq-email" className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#8392A5]">
                      Work Email *
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full px-4 py-3 rounded-xl bg-[var(--bg-subtle)] border hairline-border text-sm text-[#19232D] dark:text-[#E9E3D8] placeholder-[#64748B] focus:outline-none focus:border-[#2E4AF9]"
                    />
                  </div>
                </div>

                {/* Company, Timeline & Budget */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="inq-company" className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#8392A5]">
                      Company (Optional)
                    </label>
                    <input
                      id="inq-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Organization"
                      className="w-full px-4 py-3 rounded-xl bg-[var(--bg-subtle)] border hairline-border text-sm text-[#19232D] dark:text-[#E9E3D8] placeholder-[#64748B] focus:outline-none focus:border-[#2E4AF9]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="inq-timeline" className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#8392A5]">
                      Timeline
                    </label>
                    <select
                      id="inq-timeline"
                      value={timeline}
                      onChange={(e) => setTimeline(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl bg-[var(--bg-subtle)] border hairline-border text-sm text-[#19232D] dark:text-[#E9E3D8] focus:outline-none focus:border-[#2E4AF9]"
                    >
                      {TIMELINE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="inq-budget" className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#8392A5]">
                      Estimated Budget
                    </label>
                    <select
                      id="inq-budget"
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl bg-[var(--bg-subtle)] border hairline-border text-sm text-[#19232D] dark:text-[#E9E3D8] focus:outline-none focus:border-[#2E4AF9]"
                    >
                      {BUDGET_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-1.5">
                  <label htmlFor="inq-details" className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#8392A5]">
                    Tell us briefly about your workflow or goal
                  </label>
                  <textarea
                    id="inq-details"
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Example: We currently track orders and stock in spreadsheets and want one portal for sales, warehouse, and accounts staff."
                    className="w-full px-4 py-3 rounded-xl bg-[var(--bg-subtle)] border hairline-border text-sm text-[#19232D] dark:text-[#E9E3D8] placeholder-[#64748B] focus:outline-none focus:border-[#2E4AF9] resize-y"
                  />
                </div>

                {error && (
                  <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-sm text-red-700 dark:text-red-300">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="editorial-btn-primary w-full px-6 py-3.5 rounded-full text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <span>{isSubmitting ? 'Sending inquiry…' : 'Send Project Inquiry'}</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
