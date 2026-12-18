import React from 'react';
import { AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { useCms } from '../Context/CmsContext';

interface PositioningContent {
  badge?: string;
  headlinePrefix?: string;
  headlineHighlight?: string;
  description?: string;
}

const DEFAULT_CONTENT: PositioningContent = {
  badge: 'Why Custom Software',
  headlinePrefix: 'When spreadsheets and rigid apps',
  headlineHighlight: 'hold your team back.',
  description:
    'Most growing businesses outgrow shared spreadsheets and one-size-fits-all subscriptions. We build clear, practical software around your real workflow—and hand over complete ownership.',
};

const BEFORE_ITEMS = [
  {
    title: 'Spreadsheets that quickly fall out of sync',
    desc: 'Different staff members editing separate files leads to mismatched stock counts, billing mistakes, and wasted hours checking numbers.',
  },
  {
    title: 'Orders and approvals buried in chat apps',
    desc: 'Customer requests, receipts, and manager approvals get lost across WhatsApp, Messenger, and email threads.',
  },
  {
    title: 'Monthly per-user fees that keep climbing',
    desc: 'Foreign software tools charge more every time you hire, yet still refuse to adapt to how your business operates locally.',
  },
  {
    title: 'No long-term control over your data',
    desc: 'If a vendor raises prices, changes features, or discontinues a tool, your daily operations are suddenly at risk.',
  },
];

const AFTER_ITEMS = [
  {
    title: 'One reliable workspace for everyone',
    desc: 'Sales, inventory, accounts, and leadership all see accurate, up-to-date information with clear staff permissions.',
  },
  {
    title: 'Organized orders, payments & delivery',
    desc: 'Every request moves through clear steps from confirmation to payment reconciliation (including local gateways) and dispatch.',
  },
  {
    title: 'Built once, owned by your company',
    desc: 'No per-seat licensing traps. Your team owns the full codebase, database, and documentation from day one.',
  },
  {
    title: 'Easy to adapt as your business grows',
    desc: 'Start with the core workflow you need today and add new reports, branches, or automations whenever you are ready.',
  },
];

export const Positioning: React.FC = () => {
  const cms = useCms();
  const content = cms.getSectionBlock<PositioningContent>('positioning', 'content', DEFAULT_CONTENT);

  return (
    <section
      id="positioning"
      className="py-20 sm:py-28 bg-[var(--bg-canvas)] text-[#19232D] dark:text-[#E9E3D8] border-t hairline-border relative transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Heading */}
        <div className="max-w-3xl space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#D99B54]">
            {content.badge || DEFAULT_CONTENT.badge}
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#19232D] dark:text-[#E9E3D8] leading-[1.14]">
            {content.headlinePrefix || DEFAULT_CONTENT.headlinePrefix}{' '}
            <span className="text-[#2E4AF9] dark:text-[#59BFD1]">
              {content.headlineHighlight || DEFAULT_CONTENT.headlineHighlight}
            </span>
          </h2>
          <p className="text-base text-[#475569] dark:text-[#B8C2CC] leading-relaxed">
            {content.description || DEFAULT_CONTENT.description}
          </p>
        </div>

        {/* Clean Before vs After Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Before */}
          <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b hairline-border">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#8392A5]">
                  Before
                </p>
                <h3 className="text-xl font-bold text-[#19232D] dark:text-[#E9E3D8] mt-1">
                  Manual Tools &amp; Workarounds
                </h3>
              </div>
              <AlertCircle className="w-6 h-6 text-[#D99B54] shrink-0" />
            </div>

            <ul className="space-y-4">
              {BEFORE_ITEMS.map((item) => (
                <li key={item.title} className="space-y-1">
                  <div className="text-sm font-bold text-[#19232D] dark:text-[#E9E3D8]">
                    {item.title}
                  </div>
                  <p className="text-sm text-[#475569] dark:text-[#B8C2CC] leading-relaxed">
                    {item.desc}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* After */}
          <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6 border-[#2E4AF9]/25 dark:border-[#59BFD1]/30 relative overflow-hidden">
            <div className="amber-rule absolute top-0 inset-x-0" aria-hidden="true" />
            <div className="flex items-center justify-between pb-4 border-b hairline-border">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#2E4AF9] dark:text-[#59BFD1]">
                  With DevCenterPoint
                </p>
                <h3 className="text-xl font-bold text-[#19232D] dark:text-[#E9E3D8] mt-1">
                  Software Tailored to Your Business
                </h3>
              </div>
              <CheckCircle2 className="w-6 h-6 text-[#2E4AF9] dark:text-[#59BFD1] shrink-0" />
            </div>

            <ul className="space-y-4">
              {AFTER_ITEMS.map((item) => (
                <li key={item.title} className="space-y-1">
                  <div className="text-sm font-bold text-[#19232D] dark:text-[#E9E3D8]">
                    {item.title}
                  </div>
                  <p className="text-sm text-[#475569] dark:text-[#B8C2CC] leading-relaxed">
                    {item.desc}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="text-sm text-[#475569] dark:text-[#B8C2CC]">
            Not sure whether you need custom software or a simpler automation? We help you decide before any build begins.
          </p>
          <a
            href="/#contact"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#2E4AF9] dark:text-[#59BFD1] hover:underline"
          >
            <span>Discuss your workflow</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
};
