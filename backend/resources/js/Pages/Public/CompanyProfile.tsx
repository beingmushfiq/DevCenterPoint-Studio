import React from 'react';
import { Link } from '@inertiajs/react';
import { Printer, Mail, Phone, Globe, MapPin, ArrowLeft, Calendar, ExternalLink } from 'lucide-react';
import { CmsData } from '../../Context/CmsContext';
import { PublicPageShell } from '../../Components/PublicPageShell';
import { DevCenterPointLogo } from '../../Components/DevCenterPointLogo';

const PILLAR_COMPETENCIES = [
  {
    title: 'Business Automation',
    items: [
      'Replacing manual spreadsheets and paper registers with centralized web portals',
      'Order intake, approval routing, and status tracking across departments',
      'Local payment reconciliation (bKash, Nagad, SSLCommerz) and courier dispatch workflows',
    ],
  },
  {
    title: 'Custom Software',
    items: [
      'Tailored ERP, inventory, retail POS, and multi-branch management systems',
      'Healthcare clinic serial queues, waiting room displays, and SMS notifications',
      'Customer portals, responsive web applications, and role-based admin dashboards',
    ],
  },
  {
    title: 'Intelligent Systems',
    items: [
      'Practical AI workflow integration and automated document processing',
      'Decision-support reporting and clear operational summaries',
      'Data organization, clean migrations, and API integrations between business tools',
    ],
  },
];

const GOVERNANCE_STANDARDS = [
  '100% client ownership of delivered source code, database schema, and documentation',
  'Plain-English milestone planning with visual previews before development begins',
  'Weekly working progress reviews so stakeholders can verify requirements early',
  'Structured testing, deployment guidance, and staff handover training at launch',
  'Direct founder-led accountability and confidentiality (NDA available on request)',
];

export default function CompanyProfile(props: CmsData) {
  const settings = props.siteSettings || {};
  const contactEmail = settings.contact_email || 'hello@devcenterpoint.com';
  const contactPhone = settings.whatsapp_number || '+880 1614-430525';
  const location = settings.studio_location || 'Dhaka, Bangladesh · Serving global teams';
  const website = (settings.seo_canonical_url || 'https://devcenterpoint.com').replace(/\/$/, '');
  const bookingUrl = settings.booking_url || 'https://cal.com/devcenterpoint';
  const linkedinUrl = settings.social_linkedin || 'https://linkedin.com/company/devcenterpoint';
  const githubUrl = settings.social_github || 'https://github.com/DevCenterPoint';

  const capabilities = Array.isArray(props.capabilities) ? props.capabilities : [];
  const projects = Array.isArray(props.projects) ? props.projects : [];
  const team =
    Array.isArray(props.team) && props.team.length > 0
      ? props.team.filter((m: any) => m.is_active !== false)
      : [
          {
            id: 1,
            name: 'Mushfiqur Rahman Aayan',
            role: 'Founder & Principal Systems Architect',
            bio: 'Leads software design, business workflow automation, and delivery across client projects.',
          },
        ];

  return (
    <PublicPageShell
      cms={props}
      showInquiry={false}
      breadcrumbs={[{ name: 'Company Profile', path: '/company-profile' }]}
      meta={{
        title: 'Company Profile & Capability Statement — DevCenterPoint',
        description:
          'ATS-friendly and print-ready Company Profile for DevCenterPoint: business automation, custom software, intelligent systems, leadership, and delivered projects.',
        canonicalPath: '/company-profile',
      }}
      extraJsonLd={({ origin, canonicalUrl }) => [
        {
          '@type': 'AboutPage',
          '@id': `${canonicalUrl}#company-profile`,
          name: 'DevCenterPoint Company Profile & Capability Statement',
          url: canonicalUrl,
          about: { '@id': `${origin}/#organization` },
          mainEntity: { '@id': `${origin}/#organization` },
          author: { '@id': `${origin}/#founder` },
        },
      ]}
    >
      <div className="pt-28 sm:pt-36 pb-20 bg-[var(--bg-canvas)] text-[#19232D] dark:text-[#E9E3D8] print:pt-4 print:pb-4 print:bg-white print:text-[#19232D]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Action Toolbar (Hidden when printing/saving to PDF) */}
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#475569] dark:text-[#B8C2CC] hover:text-[#2E4AF9] dark:hover:text-[#59BFD1] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="editorial-btn-primary px-5 py-2.5 rounded-full text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save as PDF</span>
              </button>

              {bookingUrl && (
                <a
                  href={bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-full glass-panel text-sm font-semibold text-[#19232D] dark:text-[#E9E3D8] hover:border-[#2E4AF9] transition-colors inline-flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4 text-[#D99B54]" />
                  <span>Book a Call</span>
                </a>
              )}
            </div>
          </div>

          {/* Single-Column ATS-Friendly Semantic Document */}
          <article className="glass-panel print-clean-surface rounded-2xl p-8 sm:p-12 space-y-10 print:rounded-none print:border-0 print:p-0 print:space-y-6">
            {/* Document Header */}
            <header className="space-y-6 pb-8 border-b hairline-border print:pb-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <DevCenterPointLogo variant="horizontal" size="md" showTagline={false} />
                <span className="text-xs font-semibold uppercase tracking-wider text-[#D99B54]">
                  Company Profile &amp; Capability Statement
                </span>
              </div>

              <div className="space-y-2">
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#19232D] dark:text-[#E9E3D8] print:text-[#000F26]">
                  DevCenterPoint
                </h1>
                <p className="text-lg font-medium text-[#2E4AF9] dark:text-[#59BFD1] print:text-[#2E4AF9]">
                  We turn inefficient business processes into software.
                </p>
                <p className="text-sm font-medium text-[#64748B] dark:text-[#8392A5]">
                  Business automation · Custom software · Intelligent systems
                </p>
              </div>

              <div className="amber-rule" aria-hidden="true" />

              {/* Structured Contact Line */}
              <address className="not-italic grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm text-[#475569] dark:text-[#B8C2CC] print:text-[#19232D]">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#2E4AF9] dark:text-[#59BFD1] shrink-0" />
                  <a href={`mailto:${contactEmail}`} className="hover:underline">
                    {contactEmail}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#59BFD1] shrink-0" />
                  <span>{contactPhone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#D99B54] shrink-0" />
                  <a href={website} className="hover:underline">
                    {website.replace(/^https?:\/\//, '')}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#59BFD1] shrink-0" />
                  <span>{location}</span>
                </div>
              </address>
            </header>

            {/* 1. Executive Summary */}
            <section className="space-y-3">
              <h2 className="text-lg font-bold uppercase tracking-wider text-[#19232D] dark:text-[#E9E3D8] border-b hairline-border pb-2 print:text-[#000F26]">
                1. Executive Summary
              </h2>
              <h3 className="text-sm font-bold text-[#19232D] dark:text-[#E9E3D8] print:text-[#000F26]">
                What does DevCenterPoint do?
              </h3>
              <p className="text-sm sm:text-base text-[#475569] dark:text-[#B8C2CC] print:text-[#19232D] leading-relaxed">
                DevCenterPoint is a custom software studio based in Dhaka, Bangladesh, serving organizations worldwide. We turn inefficient business processes into reliable web software—building business automation, custom portals and ERP systems, and practical AI tools delivered with full source code ownership and no per-seat licensing fees.
              </p>
            </section>

            {/* 2. Core Competencies */}
            <section className="space-y-5">
              <h2 className="text-lg font-bold uppercase tracking-wider text-[#19232D] dark:text-[#E9E3D8] border-b hairline-border pb-2 print:text-[#000F26]">
                2. Core Competencies
              </h2>

              <div className="space-y-4">
                {PILLAR_COMPETENCIES.map((pillar) => (
                  <div key={pillar.title} className="space-y-1.5">
                    <h3 className="text-base font-bold text-[#19232D] dark:text-[#E9E3D8] print:text-[#000F26]">
                      {pillar.title}
                    </h3>
                    <ul className="list-disc list-inside space-y-1 text-sm text-[#475569] dark:text-[#B8C2CC] print:text-[#19232D]">
                      {pillar.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {capabilities.length > 0 && (
                <div className="pt-2 space-y-2">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#64748B] dark:text-[#8392A5]">
                    Service Catalogue
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm text-[#475569] dark:text-[#B8C2CC] print:text-[#19232D] list-disc list-inside">
                    {capabilities.map((cap: any) => (
                      <li key={cap.slug || cap.id}>
                        <strong className="text-[#19232D] dark:text-[#E9E3D8] print:text-[#000F26]">
                          {cap.title}
                        </strong>
                        {cap.tagline ? ` — ${cap.tagline}` : ''}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* 3. Delivery & Governance Standards */}
            <section className="space-y-3">
              <h2 className="text-lg font-bold uppercase tracking-wider text-[#19232D] dark:text-[#E9E3D8] border-b hairline-border pb-2 print:text-[#000F26]">
                3. Delivery &amp; Governance Standards
              </h2>
              <ul className="list-disc list-inside space-y-1.5 text-sm text-[#475569] dark:text-[#B8C2CC] print:text-[#19232D]">
                {GOVERNANCE_STANDARDS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="text-xs text-[#64748B] dark:text-[#8392A5] pt-1">
                Engagement Process: (1) Workflow Discovery → (2) Visual Plan &amp; Milestones → (3) Staged Build &amp; Testing → (4) Launch, Training &amp; Full Handover.
              </p>
            </section>

            {/* 4. Delivered Systems Summary */}
            {projects.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-lg font-bold uppercase tracking-wider text-[#19232D] dark:text-[#E9E3D8] border-b hairline-border pb-2 print:text-[#000F26]">
                  4. Selected Delivered Systems
                </h2>
                <div className="space-y-4">
                  {projects.map((proj: any) => (
                    <div key={proj.slug || proj.id} className="space-y-1 pb-3 border-b hairline-border last:border-b-0 last:pb-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-base font-bold text-[#19232D] dark:text-[#E9E3D8] print:text-[#000F26]">
                          {proj.title}
                        </h3>
                        <span className="text-xs font-medium text-[#64748B] dark:text-[#8392A5]">
                          {[proj.category, proj.year].filter(Boolean).join(' · ')}
                        </span>
                      </div>
                      {(proj.summary || proj.subtitle) && (
                        <p className="text-sm text-[#475569] dark:text-[#B8C2CC] print:text-[#19232D] leading-relaxed">
                          {proj.summary || proj.subtitle}
                        </p>
                      )}
                      {proj.live_url && (
                        <a
                          href={proj.live_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#2E4AF9] dark:text-[#59BFD1] hover:underline print:text-[#19232D]"
                        >
                          <span>{proj.live_url.replace(/^https?:\/\//, '')}</span>
                          <ExternalLink className="w-3 h-3 print:hidden" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 5. Leadership & Credentials */}
            <section className="space-y-4">
              <h2 className="text-lg font-bold uppercase tracking-wider text-[#19232D] dark:text-[#E9E3D8] border-b hairline-border pb-2 print:text-[#000F26]">
                {projects.length > 0 ? '5. Leadership & Team' : '4. Leadership & Team'}
              </h2>
              <div className="space-y-3">
                {team.map((member: any) => (
                  <div key={member.id || member.name} className="space-y-0.5">
                    <div className="text-sm font-bold text-[#19232D] dark:text-[#E9E3D8] print:text-[#000F26]">
                      {member.name} — <span className="font-medium text-[#2E4AF9] dark:text-[#59BFD1] print:text-[#19232D]">{member.role}</span>
                    </div>
                    {member.bio && (
                      <p className="text-sm text-[#475569] dark:text-[#B8C2CC] print:text-[#19232D] leading-relaxed">
                        {member.bio}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="pt-3 text-xs text-[#64748B] dark:text-[#8392A5] flex flex-wrap gap-x-5 gap-y-1">
                <span>LinkedIn: {linkedinUrl.replace(/^https?:\/\//, '')}</span>
                <span>GitHub: {githubUrl.replace(/^https?:\/\//, '')}</span>
              </div>
            </section>
          </article>

          {/* Bottom Contact CTA (hidden in print) */}
          <div className="text-center pt-4 print:hidden">
            <p className="text-sm text-[#475569] dark:text-[#B8C2CC]">
              Ready to discuss a project or vendor onboarding?{' '}
              <a
                href="/#contact"
                className="font-semibold text-[#2E4AF9] dark:text-[#59BFD1] hover:underline"
              >
                Start a conversation
              </a>
            </p>
          </div>
        </div>
      </div>
    </PublicPageShell>
  );
}
