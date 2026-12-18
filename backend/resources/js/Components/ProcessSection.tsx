import React from 'react';
import { MessageSquare, LayoutTemplate, Hammer, Rocket } from 'lucide-react';
import { useCms } from '../Context/CmsContext';

const STEPS = [
  {
    number: '01',
    icon: MessageSquare,
    title: 'Understand Your Workflow',
    description:
      'We listen to how your team handles daily orders, approvals, or data today and pinpoint where time and money are being lost.',
    outcome: 'Clear project goals & scope summary',
  },
  {
    number: '02',
    icon: LayoutTemplate,
    title: 'Plan & Preview',
    description:
      'Before coding begins, you review simple screen layouts, timelines, and milestones so everyone agrees on what is being built.',
    outcome: 'Visual screens & milestone schedule',
  },
  {
    number: '03',
    icon: Hammer,
    title: 'Build & Test Together',
    description:
      'We build in steady weekly stages and share working previews so your staff can test early and request practical adjustments.',
    outcome: 'Working software reviewed step by step',
  },
  {
    number: '04',
    icon: Rocket,
    title: 'Launch & Handover',
    description:
      'We deploy your system, guide your team through using it, and hand over full documentation and source code ownership.',
    outcome: 'Live platform, training & full IP handover',
  },
];

interface ProcessHeader {
  badge?: string;
  headline?: string;
  description?: string;
}

const DEFAULT_HEADER: ProcessHeader = {
  badge: 'How We Work',
  headline: 'Four Clear Steps From Idea to Launch',
  description:
    'No confusing jargon or black-box surprises. You know what is happening at every stage of the project.',
};

export const ProcessSection: React.FC = () => {
  const cms = useCms();
  const header = cms.getSectionBlock<ProcessHeader>('process', 'header', DEFAULT_HEADER);

  return (
    <section
      id="process"
      className="py-20 sm:py-28 bg-[var(--bg-canvas)] text-[#19232D] dark:text-[#E9E3D8] border-t hairline-border relative transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[#D99B54]">
            {header.badge || DEFAULT_HEADER.badge}
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#19232D] dark:text-[#E9E3D8]">
            {header.headline || DEFAULT_HEADER.headline}
          </h2>
          <p className="text-base text-[#475569] dark:text-[#B8C2CC] leading-relaxed">
            {header.description || DEFAULT_HEADER.description}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="glass-panel rounded-2xl p-6 flex flex-col justify-between space-y-5 relative overflow-hidden"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[var(--accent-subtle)] text-[#2E4AF9] dark:text-[#59BFD1] border hairline-border flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-[#D99B54]">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-[#19232D] dark:text-[#E9E3D8]">
                    {step.title}
                  </h3>

                  <p className="text-sm text-[#475569] dark:text-[#B8C2CC] leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div className="pt-4 border-t hairline-border text-xs font-semibold text-[#19232D] dark:text-[#E9E3D8]">
                  {step.outcome}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
