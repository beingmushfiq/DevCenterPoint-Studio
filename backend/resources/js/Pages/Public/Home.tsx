import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ThemeProvider } from '../../Context/ThemeContext';
import { CmsProvider, CmsData } from '../../Context/CmsContext';
import { SEOProvider } from '../../Components/SEOHead';
import { SiteHeader } from '../../Components/SiteHeader';
import { Hero } from '../../Components/Hero';
import { SiteFooter } from '../../Components/SiteFooter';
import { BackToTop } from '../../Components/BackToTop';
import { MobileBottomActionBar } from '../../Components/MobileBottomActionBar';
import { CookieConsentBanner } from '../../Components/CookieConsentBanner';
import { initSmoothScroll } from '../../lib/lenis';
import { trackSandboxOpen } from '../../lib/tracking';

// Below-the-fold sections are code-split so the initial homepage payload stays small.
const Positioning = React.lazy(() =>
  import('../../Components/Positioning').then((m) => ({ default: m.Positioning }))
);
const CapabilitiesSection = React.lazy(() =>
  import('../../Components/CapabilitiesSection').then((m) => ({ default: m.CapabilitiesSection }))
);
const SelectedWorkSection = React.lazy(() =>
  import('../../Components/SelectedWorkSection').then((m) => ({ default: m.SelectedWorkSection }))
);
const TestimonialsSection = React.lazy(() =>
  import('../../Components/TestimonialsSection').then((m) => ({ default: m.TestimonialsSection }))
);
const AboutPrinciples = React.lazy(() =>
  import('../../Components/AboutPrinciples').then((m) => ({ default: m.AboutPrinciples }))
);
const ProcessSection = React.lazy(() =>
  import('../../Components/ProcessSection').then((m) => ({ default: m.ProcessSection }))
);
const FAQSection = React.lazy(() =>
  import('../../Components/FAQSection').then((m) => ({ default: m.FAQSection }))
);
const PlansPricingSection = React.lazy(() =>
  import('../../Components/PlansPricingSection').then((m) => ({ default: m.PlansPricingSection }))
);
const ProjectInquiryBuilder = React.lazy(() =>
  import('../../Components/ProjectInquiryBuilder').then((m) => ({ default: m.ProjectInquiryBuilder }))
);
const NewsletterSignup = React.lazy(() =>
  import('../../Components/NewsletterSignup').then((m) => ({ default: m.NewsletterSignup }))
);
const ClientDemoSandboxModal = React.lazy(() =>
  import('../../Components/ClientDemoSandboxModal').then((m) => ({ default: m.ClientDemoSandboxModal }))
);

interface ScrollRevealSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

function ScrollRevealSection({
  children,
  className = '',
  delay = 0,
  yOffset = 24,
}: ScrollRevealSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05, margin: '0px 0px -40px 0px' }}
      transition={{
        duration: 0.6,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`w-full ${className}`}
    >
      {children}
    </motion.div>
  );
}

function DeferredSection({ children, className, delay, yOffset }: ScrollRevealSectionProps) {
  return (
    <ScrollRevealSection className={className} delay={delay} yOffset={yOffset}>
      <React.Suspense fallback={<div className="w-full min-h-[28vh]" aria-hidden="true" />}>
        {children}
      </React.Suspense>
    </ScrollRevealSection>
  );
}

export default function Home(props: CmsData) {
  const [isSandboxOpen, setIsSandboxOpen] = React.useState(false);

  const openSandbox = React.useCallback((source: string) => {
    trackSandboxOpen(source);
    setIsSandboxOpen(true);
  }, []);

  React.useEffect(() => {
    initSmoothScroll();
  }, []);

  const hasSandboxApps = Array.isArray(props.sandboxApps) ? props.sandboxApps.length > 0 : true;

  return (
    <CmsProvider value={props}>
      <SEOProvider isHome={true}>
        <ThemeProvider>
          <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-ink)] font-sans antialiased relative selection:bg-[#2E4AF9] selection:text-white">
            {/* Streamlined Fixed Header */}
            <SiteHeader onOpenSandbox={hasSandboxApps ? () => openSandbox('site_header') : undefined} />

            {/* Main 7-Section Editorial Flow */}
            <main id="main-content">
              {/* 1. Hero — Clear Value Proposition, Video Overview & 3 Brand Pillars */}
              <Hero onOpenSandbox={hasSandboxApps ? () => openSandbox('hero') : undefined} />

              {/* 2. Why Custom Software — Plain-English Before & After */}
              <DeferredSection>
                <Positioning />
              </DeferredSection>

              {/* 3. What We Build — Business Outcomes & Services */}
              <DeferredSection>
                <CapabilitiesSection />
              </DeferredSection>

              {/* 4. Selected Work — Real Systems Delivered */}
              <DeferredSection>
                <SelectedWorkSection />
              </DeferredSection>

              {/* 5. Client Trust & Leadership (plus link to ATS/PDF Company Profile) */}
              <DeferredSection>
                <TestimonialsSection />
                <AboutPrinciples />
              </DeferredSection>

              {/* 6. Simple 4-Step Process, Common Questions & Optional Pricing */}
              <DeferredSection>
                <ProcessSection />
                <FAQSection />
                {props.plans && props.plans.length > 0 && props.siteSettings?.show_pricing_on_site === 'true' && (
                  <PlansPricingSection
                    plans={props.plans}
                    isVisible={true}
                    heading={props.siteSettings?.pricing_section_heading || 'Engagement Options'}
                    subheading={props.siteSettings?.pricing_section_subheading || 'Clear milestones, dedicated team communication, and full ownership of your software.'}
                  />
                )}
              </DeferredSection>

              {/* 7. Start a Conversation & Optional Updates */}
              <DeferredSection>
                <ProjectInquiryBuilder />
                <NewsletterSignup />
              </DeferredSection>
            </main>

            <SiteFooter />

            <BackToTop />

            <MobileBottomActionBar />

            <CookieConsentBanner />

            <React.Suspense fallback={null}>
              <ClientDemoSandboxModal
                isOpen={isSandboxOpen}
                onClose={() => setIsSandboxOpen(false)}
              />
            </React.Suspense>
          </div>
        </ThemeProvider>
      </SEOProvider>
    </CmsProvider>
  );
}
