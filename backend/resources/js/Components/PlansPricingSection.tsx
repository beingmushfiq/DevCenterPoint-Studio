import React, { useState } from 'react';
import { Check, ArrowRight, Clock, ShieldCheck } from 'lucide-react';

export type CurrencyKey = 'USD' | 'EUR' | 'GBP' | 'BDT';

export interface PlanData {
  id: number;
  slug: string;
  name: string;
  badge?: string | null;
  tagline?: string | null;
  description?: string | null;
  pricing_model: string;
  price_usd?: string | null;
  price_eur?: string | null;
  price_gbp?: string | null;
  price_bdt?: string | null;
  billing_period?: string | null;
  timeline_estimate?: string | null;
  squad_composition?: string | null;
  sla_commitment?: string | null;
  recommended_for?: string | null;
  features?: string[] | null;
  cta_text?: string | null;
  cta_action?: string | null;
  cta_url?: string | null;
  display_order: number;
  is_featured: boolean;
  is_published: boolean;
}

interface Props {
  plans?: PlanData[];
  isVisible?: boolean;
  heading?: string;
  subheading?: string;
  onSelectPlan?: (plan: PlanData) => void;
}

const CURRENCIES: CurrencyKey[] = ['USD', 'EUR', 'GBP', 'BDT'];

export const PlansPricingSection: React.FC<Props> = ({
  plans = [],
  isVisible = false,
  heading = 'Engagement Options',
  subheading = 'Clear milestones, straightforward pricing, and full ownership of your software.',
  onSelectPlan,
}) => {
  const [activeCurrency, setActiveCurrency] = useState<CurrencyKey>('USD');

  if (!isVisible || !plans || plans.length === 0) return null;

  const getPrice = (plan: PlanData): string => {
    switch (activeCurrency) {
      case 'EUR':
        return plan.price_eur || plan.price_usd || 'Custom Scope';
      case 'GBP':
        return plan.price_gbp || plan.price_usd || 'Custom Scope';
      case 'BDT':
        return plan.price_bdt || plan.price_usd || 'Custom Scope';
      case 'USD':
      default:
        return plan.price_usd || 'Custom Scope';
    }
  };

  const handlePlanClick = (plan: PlanData) => {
    if (onSelectPlan) {
      onSelectPlan(plan);
    } else if (plan.cta_url) {
      window.open(plan.cta_url, '_blank', 'noopener,noreferrer');
    } else {
      const contactEl = document.getElementById('contact');
      if (contactEl) contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="pricing"
      className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[var(--bg-canvas)] text-[#19232D] dark:text-[#E9E3D8] border-t hairline-border transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#D99B54]">
              Engagement Models
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#19232D] dark:text-[#E9E3D8]">
              {heading}
            </h2>
            <p className="text-base text-[#475569] dark:text-[#B8C2CC]">{subheading}</p>
          </div>

          <div className="inline-flex items-center p-1 rounded-full bg-[var(--bg-subtle)] border hairline-border shrink-0">
            {CURRENCIES.map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => setActiveCurrency(curr)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  activeCurrency === curr
                    ? 'bg-[#2E4AF9] text-white'
                    : 'text-[#475569] dark:text-[#B8C2CC] hover:text-[#19232D] dark:hover:text-[#E9E3D8]'
                }`}
              >
                {curr}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`glass-panel rounded-2xl p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden ${
                plan.is_featured ? 'border-[#2E4AF9] dark:border-[#59BFD1]' : ''
              }`}
            >
              {plan.is_featured && <div className="amber-rule absolute top-0 inset-x-0" aria-hidden="true" />}

              <div className="space-y-5">
                <div className="space-y-2">
                  {plan.badge && (
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--accent-subtle)] text-[#2E4AF9] dark:text-[#59BFD1] border hairline-border">
                      {plan.badge}
                    </span>
                  )}
                  <h3 className="text-xl font-bold text-[#19232D] dark:text-[#E9E3D8]">
                    {plan.name}
                  </h3>
                  {plan.tagline && (
                    <p className="text-sm text-[#475569] dark:text-[#B8C2CC]">{plan.tagline}</p>
                  )}
                </div>

                <div className="py-4 border-y hairline-border">
                  <div className="text-3xl font-bold text-[#19232D] dark:text-[#E9E3D8]">
                    {getPrice(plan)}
                  </div>
                  {plan.billing_period && (
                    <div className="text-xs text-[#64748B] dark:text-[#8392A5] mt-1">
                      {plan.billing_period}
                    </div>
                  )}
                </div>

                <div className="space-y-2 text-xs text-[#475569] dark:text-[#B8C2CC]">
                  {plan.timeline_estimate && (
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-[#59BFD1]" />
                      <span>Timeline: {plan.timeline_estimate}</span>
                    </div>
                  )}
                  {plan.sla_commitment && (
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#D99B54]" />
                      <span>{plan.sla_commitment}</span>
                    </div>
                  )}
                </div>

                {Array.isArray(plan.features) && plan.features.length > 0 && (
                  <ul className="space-y-2.5 pt-2">
                    {plan.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-[#19232D] dark:text-[#E9E3D8]">
                        <Check className="w-4 h-4 text-[#59BFD1] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                type="button"
                onClick={() => handlePlanClick(plan)}
                className={`mt-8 w-full px-5 py-3 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  plan.is_featured
                    ? 'editorial-btn-primary'
                    : 'bg-[var(--bg-subtle)] text-[#19232D] dark:text-[#E9E3D8] border hairline-border hover:border-[#2E4AF9]'
                }`}
              >
                <span>{plan.cta_text || 'Discuss This Option'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
