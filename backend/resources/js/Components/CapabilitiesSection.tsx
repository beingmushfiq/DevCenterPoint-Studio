import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { CAPABILITIES_DATA } from '../data/capabilities';
import { Capability } from '../types';
import {
  ArrowRight,
  Code,
  Cpu,
  Palette,
  Building2,
  ShoppingBag,
  Activity,
  Smartphone,
  Server,
  CheckCircle2,
} from 'lucide-react';
import { useCms } from '../Context/CmsContext';
import { SectionState } from './SectionState';

const iconMap: Record<string, React.ElementType> = {
  Code2: Code,
  Cpu,
  Palette,
  Building2,
  ShoppingBag,
  Activity,
  Smartphone,
  Server,
};

export const CapabilitiesSection: React.FC = () => {
  const cms = useCms();
  const hasCmsCapabilities = Array.isArray(cms.capabilities);

  const capabilities: Capability[] =
    hasCmsCapabilities && cms.capabilities!.length > 0
      ? cms.capabilities!.map((c: any, idx: number) => ({
          id: c.slug || String(c.id),
          number: String(idx + 1).padStart(2, '0'),
          title: c.title || c.name,
          tagline: c.tagline || '',
          description: c.description,
          keyOutputs: Array.isArray(c.features) ? c.features : c.keyOutputs || [],
          techStack: Array.isArray(c.technologies) ? c.technologies : c.techStack || [],
          architectureHighlights: Array.isArray(c.architecture_points)
            ? c.architecture_points
            : c.architectureHighlights || [],
          iconName: c.icon_name || c.iconName || 'Code2',
        }))
      : hasCmsCapabilities
        ? []
        : CAPABILITIES_DATA;

  const [selectedId, setSelectedId] = useState<string>(capabilities[0]?.id || '01');
  const activeCapability = capabilities.find((c) => c.id === selectedId) || capabilities[0];

  if (capabilities.length === 0 || !activeCapability) {
    return (
      <section id="capabilities" className="py-20 sm:py-28 bg-[var(--bg-canvas)] border-t hairline-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionState
            variant="empty"
            title="Services are being updated"
            description="Our service catalogue is being refreshed. Reach out directly if you would like to discuss your project."
          />
        </div>
      </section>
    );
  }

  const ActiveIcon = iconMap[activeCapability.iconName] || Code;

  return (
    <section
      id="capabilities"
      className="py-20 sm:py-28 bg-[var(--bg-canvas)] text-[#19232D] dark:text-[#E9E3D8] border-t hairline-border relative transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between pb-8 border-b hairline-border gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#D99B54]">
              What We Build
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#19232D] dark:text-[#E9E3D8]">
              Practical Software Services
            </h2>
            <p className="text-base text-[#475569] dark:text-[#B8C2CC] leading-relaxed">
              Clear deliverables built for everyday business teams—from replacing paper workflows to launching custom web platforms and practical AI tools.
            </p>
          </div>

          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#2E4AF9] dark:text-[#59BFD1] hover:underline shrink-0"
          >
            <span>See all services</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Clean Two-Column Service Explorer (No Code Inspector clutter) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left selector list */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
            {capabilities.map((cap) => {
              const Icon = iconMap[cap.iconName] || Code;
              const isSelected = cap.id === activeCapability.id;
              return (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => setSelectedId(cap.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center gap-3.5 cursor-pointer ${
                    isSelected
                      ? 'glass-panel border-[#2E4AF9] dark:border-[#59BFD1]'
                      : 'bg-transparent border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border hairline-border ${
                      isSelected
                        ? 'bg-[#2E4AF9] text-white border-[#2E4AF9]'
                        : 'bg-[var(--bg-subtle)] text-[#475569] dark:text-[#B8C2CC]'
                    }`}
                  >
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#19232D] dark:text-[#E9E3D8] truncate">
                      {cap.title}
                    </div>
                    {cap.tagline && (
                      <div className="text-xs text-[#64748B] dark:text-[#8392A5] truncate mt-0.5">
                        {cap.tagline}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right outcome detail card */}
          <div className="lg:col-span-7 glass-panel rounded-2xl p-6 sm:p-9 space-y-6 relative overflow-hidden">
            <div className="amber-rule absolute top-0 inset-x-0" aria-hidden="true" />

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[var(--accent-subtle)] text-[#2E4AF9] dark:text-[#59BFD1] border hairline-border flex items-center justify-center shrink-0">
                <ActiveIcon className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-2xl font-bold text-[#19232D] dark:text-[#E9E3D8]">
                  {activeCapability.title}
                </h3>
                {activeCapability.tagline && (
                  <p className="text-sm font-medium text-[#2E4AF9] dark:text-[#59BFD1]">
                    {activeCapability.tagline}
                  </p>
                )}
              </div>
            </div>

            <p className="text-base text-[#475569] dark:text-[#B8C2CC] leading-relaxed">
              {activeCapability.description}
            </p>

            {activeCapability.keyOutputs.length > 0 && (
              <div className="space-y-3 pt-4 border-t hairline-border">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-[#8392A5]">
                  What This Includes
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeCapability.keyOutputs.map((output) => (
                    <li
                      key={output}
                      className="flex items-start gap-2.5 text-sm text-[#19232D] dark:text-[#E9E3D8]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#59BFD1] shrink-0 mt-0.5" />
                      <span>{output}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-4 border-t hairline-border flex flex-wrap items-center gap-3">
              <Link
                href={`/services/${activeCapability.id}`}
                className="editorial-btn-primary px-5 py-2.5 rounded-full text-sm inline-flex items-center gap-2"
              >
                <span>Learn More</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="/#contact"
                className="px-5 py-2.5 rounded-full border hairline-border bg-[var(--bg-subtle)] text-sm font-semibold text-[#19232D] dark:text-[#E9E3D8] hover:border-[#2E4AF9] transition-colors"
              >
                Discuss This Service
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
