import React from 'react';
import { CmsProvider, CmsData } from '../Context/CmsContext';
import { SEOProvider, type BreadcrumbItem, type ArticleMeta } from './SEOHead';
import { ThemeProvider } from '../Context/ThemeContext';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { BackToTop } from './BackToTop';
import { MobileBottomActionBar } from './MobileBottomActionBar';
import { CookieConsentBanner } from './CookieConsentBanner';
import { initSmoothScroll } from '../lib/lenis';
import { trackSandboxOpen } from '../lib/tracking';

const ProjectInquiryBuilder = React.lazy(() =>
  import('./ProjectInquiryBuilder').then((m) => ({ default: m.ProjectInquiryBuilder }))
);
const ClientDemoSandboxModal = React.lazy(() =>
  import('./ClientDemoSandboxModal').then((m) => ({ default: m.ClientDemoSandboxModal }))
);

export interface PublicPageMeta {
  title: string;
  description: string;
  canonicalPath: string;
}

interface PublicPageShellProps {
  cms: CmsData;
  meta: PublicPageMeta;
  ogType?: string;
  breadcrumbs?: BreadcrumbItem[];
  pageImage?: string | null;
  articleMeta?: ArticleMeta;
  extraJsonLd?: (ctx: {
    origin: string;
    canonicalUrl: string;
    ogImageUrl: string;
  }) => Array<Record<string, unknown>>;
  showInquiry?: boolean;
  children: React.ReactNode;
}

export const PublicPageShell: React.FC<PublicPageShellProps> = ({
  cms,
  meta,
  ogType = 'website',
  breadcrumbs,
  pageImage,
  articleMeta,
  extraJsonLd,
  showInquiry = true,
  children,
}) => {
  const [isSandboxOpen, setIsSandboxOpen] = React.useState(false);
  const openSandbox = React.useCallback((source: string) => {
    trackSandboxOpen(source);
    setIsSandboxOpen(true);
  }, []);

  React.useEffect(() => {
    initSmoothScroll();
  }, []);

  return (
    <CmsProvider value={cms}>
      <SEOProvider
        isHome={false}
        override={meta}
        ogType={ogType}
        breadcrumbs={breadcrumbs}
        pageImage={pageImage}
        articleMeta={articleMeta}
        extraJsonLd={extraJsonLd}
      >
        <ThemeProvider>
          <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-ink)] font-sans antialiased relative selection:bg-[#2E4AF9] selection:text-white print:bg-white print:text-[#19232D]">
            <SiteHeader onOpenSandbox={() => openSandbox('site_header')} />

            <main id="main-content">
              {children}

              {showInquiry && (
                <div className="print:hidden">
                  <React.Suspense fallback={<div className="w-full min-h-[40vh]" aria-hidden="true" />}>
                    <ProjectInquiryBuilder />
                  </React.Suspense>
                </div>
              )}
            </main>

            <SiteFooter />

            <div className="print:hidden">
              <BackToTop />
              <MobileBottomActionBar />
              <CookieConsentBanner />
            </div>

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
};

export default PublicPageShell;
