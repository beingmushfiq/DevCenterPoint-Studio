import React from 'react';
import { Quote, Building2 } from 'lucide-react';
import { useCms } from '../Context/CmsContext';
import { SectionState } from './SectionState';

interface TestimonialItem {
  id?: number;
  client_name: string;
  client_role: string;
  company_name: string;
  company_logo_url?: string | null;
  avatar_url?: string | null;
  quote: string;
  project_reference?: string | null;
  metric_highlight?: string | null;
  is_published?: boolean;
}

const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    client_name: 'Distribution Operations',
    client_role: 'Inventory & Fulfillment',
    company_name: 'DevCenterPoint ERP Demo',
    quote:
      'Centralized warehouse stock tracking, barcode lookup, and organized order dispatch replaced disconnected spreadsheets across sales channels.',
    project_reference: 'demoerp.devcenterpoint.com',
    metric_highlight: 'Unified Inventory',
    is_published: true,
  },
  {
    client_name: 'Pharmacy & Clinic Desk',
    client_role: 'Patient Queue Operations',
    company_name: 'Feroza Clinic Serial Manager',
    quote:
      'Digital patient queues with waiting room screens and SMS updates turned crowded paper lists into a calm, orderly check-in workflow.',
    project_reference: 'serial.ferozamedicinecorner.com',
    metric_highlight: 'Digital Queue Workflow',
    is_published: true,
  },
];

export const TestimonialsSection: React.FC = () => {
  const cms = useCms();
  const hasCmsTestimonials = Array.isArray(cms.testimonials);

  const items =
    hasCmsTestimonials && cms.testimonials!.length > 0
      ? cms.testimonials!.filter((t) => t.is_published !== false)
      : hasCmsTestimonials
        ? []
        : DEFAULT_TESTIMONIALS;

  const title = cms.getSetting('testimonials_heading', 'What Clients & Teams Experience');
  const subtitle = cms.getSetting(
    'testimonials_subheading',
    'Verified deployments and day-to-day operational improvements from systems running in production.'
  );

  return (
    <section
      id="testimonials"
      className="py-20 sm:py-24 bg-[var(--bg-canvas)] text-[#19232D] dark:text-[#E9E3D8] border-t hairline-border relative transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[#D99B54]">
            Client Proof
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#19232D] dark:text-[#E9E3D8]">
            {title}
          </h2>
          <p className="text-base text-[#475569] dark:text-[#B8C2CC] leading-relaxed">
            {subtitle}
          </p>
        </div>

        {items.length === 0 ? (
          <SectionState
            variant="empty"
            title="Client stories coming soon"
            description="We are publishing verified project feedback and case summaries."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {items.map((item, idx) => (
              <figure
                key={item.id || idx}
                className="glass-panel rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <Quote className="w-6 h-6 text-[#D99B54]" />
                    {item.metric_highlight && (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[var(--accent-subtle)] text-[#2E4AF9] dark:text-[#59BFD1] border hairline-border">
                        {item.metric_highlight}
                      </span>
                    )}
                  </div>

                  <blockquote className="text-base text-[#19232D] dark:text-[#E9E3D8] leading-relaxed">
                    “{item.quote}”
                  </blockquote>
                </div>

                <figcaption className="pt-4 border-t hairline-border flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {item.avatar_url ? (
                      <img
                        src={item.avatar_url}
                        alt={item.client_name}
                        className="w-10 h-10 rounded-full object-cover border hairline-border shrink-0"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[var(--bg-subtle)] border hairline-border flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4 text-[#59BFD1]" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#19232D] dark:text-[#E9E3D8] truncate">
                        {item.client_name}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-[#8392A5] truncate">
                        {item.client_role} · {item.company_name}
                      </div>
                    </div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
