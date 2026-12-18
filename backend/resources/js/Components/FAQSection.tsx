import React, { useMemo, useState } from 'react';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { FAQ_DATA } from '../data/faq';
import { FAQItem } from '../types';
import { useCms } from '../Context/CmsContext';

interface FaqHeaderContent {
  badge?: string;
  headline?: string;
  description?: string;
}

const DEFAULT_FAQ_HEADER: FaqHeaderContent = {
  badge: 'Common Questions',
  headline: 'Frequently Asked Questions',
  description:
    'Straightforward answers on how we work, project ownership, timelines, and ongoing support.',
};

export const FAQSection: React.FC = () => {
  const cms = useCms();
  const headerContent = cms.getSectionBlock<FaqHeaderContent>('faq', 'header', DEFAULT_FAQ_HEADER);

  const allFaqs: FAQItem[] = useMemo(() => {
    if (cms.faqs && cms.faqs.length > 0) {
      return cms.faqs.map((f: any) => ({
        id: `faq-${f.id}`,
        question: f.question,
        answer: f.answer,
        category: f.category || 'General',
        highlights: [],
      }));
    }
    return FAQ_DATA;
  }, [cms.faqs]);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(allFaqs.map((f) => f.category)));
    return ['All', ...cats];
  }, [allFaqs]);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [expandedId, setExpandedId] = useState<string | null>(allFaqs[0]?.id || null);

  const filteredFAQs = useMemo(() => {
    if (selectedCategory === 'All') return allFaqs;
    return allFaqs.filter((item) => item.category === selectedCategory);
  }, [allFaqs, selectedCategory]);

  return (
    <section
      id="faq"
      className="py-20 sm:py-24 bg-[var(--bg-canvas)] text-[#19232D] dark:text-[#E9E3D8] border-t hairline-border transition-colors duration-300"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[#D99B54]">
            {headerContent.badge || DEFAULT_FAQ_HEADER.badge}
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#19232D] dark:text-[#E9E3D8]">
            {headerContent.headline || DEFAULT_FAQ_HEADER.headline}
          </h2>
          <p className="text-base text-[#475569] dark:text-[#B8C2CC] leading-relaxed max-w-2xl mx-auto">
            {headerContent.description || DEFAULT_FAQ_HEADER.description}
          </p>
        </div>

        {categories.length > 2 && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#2E4AF9] text-white border-[#2E4AF9]'
                      : 'bg-[var(--bg-subtle)] text-[#475569] dark:text-[#B8C2CC] border-[var(--border-hairline)] hover:text-[#19232D] dark:hover:text-[#E9E3D8]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        <div className="space-y-3">
          {filteredFAQs.map((item) => {
            const isOpen = expandedId === item.id;
            return (
              <div
                key={item.id}
                className="glass-panel rounded-2xl overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="w-full text-left px-6 py-5 flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="text-base font-semibold text-[#19232D] dark:text-[#E9E3D8]">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#64748B] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#2E4AF9] dark:text-[#59BFD1]' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-6 pb-5 pt-0 text-sm sm:text-base text-[#475569] dark:text-[#B8C2CC] leading-relaxed border-t hairline-border/60">
                    <div className="pt-4">{item.answer}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="text-center pt-2">
          <p className="text-sm text-[#475569] dark:text-[#B8C2CC]">
            Have a specific question about your business or procurement process?{' '}
            <a
              href="/#contact"
              className="inline-flex items-center gap-1 font-semibold text-[#2E4AF9] dark:text-[#59BFD1] hover:underline"
            >
              <span>Send us a message</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </p>
        </div>
      </div>
    </section>
  );
};
