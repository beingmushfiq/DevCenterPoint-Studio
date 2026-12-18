import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Head } from '@inertiajs/react';
import { useCms, CmsContextValue } from '../Context/CmsContext';

export interface SectionSEOMetadata {
  title: string;
  description: string;
  sectionName: string;
  hash: string;
}

export interface BreadcrumbItem {
  name: string;
  path?: string;
}

export interface ArticleMeta {
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  section?: string;
  tags?: string[];
}

export const SECTION_METADATA: Record<string, SectionSEOMetadata> = {
  hero: {
    title: 'DevCenterPoint — Business Automation, Custom Software & Intelligent Systems',
    description:
      'We turn inefficient business processes into software. Custom web systems, business automation, and practical AI solutions built with full ownership.',
    sectionName: 'Home',
    hash: '',
  },
  positioning: {
    title: 'Why Custom Software — DevCenterPoint',
    description:
      'Replace manual spreadsheets, scattered chat orders, and rigid subscriptions with clear software built around your team.',
    sectionName: 'Why Custom Software',
    hash: '#positioning',
  },
  capabilities: {
    title: 'Services & Capabilities — DevCenterPoint',
    description:
      'Business automation, custom web portals, ERP systems, e-commerce, and intelligent AI tools tailored to your operations.',
    sectionName: 'Services',
    hash: '#capabilities',
  },
  work: {
    title: 'Selected Work & Case Studies — DevCenterPoint',
    description:
      'Explore real software systems built by DevCenterPoint for businesses, healthcare clinics, retail teams, and organizations.',
    sectionName: 'Selected Work',
    hash: '#work',
  },
  testimonials: {
    title: 'Client Proof & Outcomes — DevCenterPoint',
    description:
      'Verified deployments and operational feedback from teams using software engineered by DevCenterPoint.',
    sectionName: 'Client Proof',
    hash: '#testimonials',
  },
  about: {
    title: 'Leadership & Company Profile — DevCenterPoint',
    description:
      'Meet the people behind DevCenterPoint and explore our ATS-friendly, print-ready Company Profile and Capability Statement.',
    sectionName: 'About',
    hash: '#about',
  },
  process: {
    title: 'How We Work — DevCenterPoint',
    description:
      'Four clear steps from workflow discovery and visual planning to testing, launch, training, and full ownership handover.',
    sectionName: 'Process',
    hash: '#process',
  },
  faq: {
    title: 'Frequently Asked Questions — DevCenterPoint',
    description:
      'Clear answers on software ownership, timelines, engagement options, confidentiality, and post-launch support.',
    sectionName: 'FAQ',
    hash: '#faq',
  },
  contact: {
    title: 'Start a Project — DevCenterPoint',
    description:
      'Tell us what you want to simplify or build. Speak directly with our team to plan your next business software project.',
    sectionName: 'Contact',
    hash: '#contact',
  },
  newsletter: {
    title: 'Updates & Practical Guides — DevCenterPoint',
    description:
      'Occasional notes on business automation, custom software strategy, and lessons from real projects.',
    sectionName: 'Newsletter',
    hash: '#newsletter',
  },
};

export const SECTION_ORDER: Array<keyof typeof SECTION_METADATA> = [
  'hero',
  'positioning',
  'capabilities',
  'work',
  'testimonials',
  'about',
  'process',
  'faq',
  'contact',
  'newsletter',
];

interface SEOOverride {
  title?: string;
  description?: string;
  canonicalPath?: string;
}

interface SEOContextType {
  activeSection: string;
  setActiveSection: (section: string) => void;
  setCustomSEO: (override: SEOOverride | null) => void;
  currentMeta: SectionSEOMetadata;
}

const SEOContext = createContext<SEOContextType | undefined>(undefined);

const DEFAULT_ORIGIN = 'https://devcenterpoint.com';

function toAbsoluteUrl(value: string, origin: string): string {
  if (/^https?:\/\//i.test(value)) return value;
  return `${origin}/${value.replace(/^\/+/, '')}`;
}

function normalizeCanonical(origin: string, canonicalPath?: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  if (!canonicalPath) return `${cleanOrigin}/`;
  if (/^https?:\/\//i.test(canonicalPath)) {
    return canonicalPath.split('#')[0];
  }
  const withoutHash = canonicalPath.split('#')[0].trim();
  if (!withoutHash || withoutHash === '/') return `${cleanOrigin}/`;
  return `${cleanOrigin}/${withoutHash.replace(/^\/+|\/+$/g, '')}`;
}

export const SEOProvider: React.FC<{
  children: React.ReactNode;
  isHome?: boolean;
  override?: SEOOverride | null;
  ogType?: string;
  breadcrumbs?: BreadcrumbItem[];
  pageImage?: string | null;
  articleMeta?: ArticleMeta;
  extraJsonLd?: (ctx: {
    origin: string;
    canonicalUrl: string;
    ogImageUrl: string;
  }) => Array<Record<string, unknown>>;
}> = ({
  children,
  isHome = false,
  override = null,
  ogType = 'website',
  breadcrumbs,
  pageImage,
  articleMeta,
  extraJsonLd,
}) => {
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [customSEO, setCustomSEO] = useState<SEOOverride | null>(null);
  const cms = useCms();

  // Only run homepage scroll-spy on the homepage so subpages never flicker titles.
  useEffect(() => {
    if (!isHome) return;

    let ticking = false;

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollPos = window.scrollY + 240;

          for (let i = SECTION_ORDER.length - 1; i >= 0; i--) {
            const id = SECTION_ORDER[i];
            const el = document.getElementById(id);
            if (el) {
              const top = el.getBoundingClientRect().top + window.scrollY;
              if (scrollPos >= top) {
                setActiveSection(id);
                break;
              }
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => window.removeEventListener('scroll', onScroll);
  }, [isHome]);

  const baseMeta = SECTION_METADATA[activeSection] || SECTION_METADATA.hero;
  const effective = override ?? customSEO;
  const isHero = isHome && activeSection === 'hero' && !effective;

  const currentMeta: SectionSEOMetadata = {
    title:
      effective?.title ||
      (isHero ? cms.getSetting('seo_meta_title', baseMeta.title) : baseMeta.title),
    description:
      effective?.description ||
      (isHero ? cms.getSetting('seo_meta_description', baseMeta.description) : baseMeta.description),
    sectionName: baseMeta.sectionName,
    // Always keep canonical path fragment-free (homepage canonical is "/").
    hash: effective?.canonicalPath || '/',
  };

  return (
    <SEOContext.Provider
      value={{
        activeSection,
        setActiveSection,
        setCustomSEO,
        currentMeta,
      }}
    >
      <SEOHead
        meta={currentMeta}
        isHome={isHome}
        siteName={cms.getSetting('site_name', 'DevCenterPoint')}
        ogImage={pageImage || cms.getSetting('seo_og_image', '/og-image.png')}
        canonicalBase={cms.getSetting('seo_canonical_url', DEFAULT_ORIGIN)}
        cms={cms}
        ogType={ogType}
        breadcrumbs={breadcrumbs}
        articleMeta={articleMeta}
        extraJsonLd={extraJsonLd}
      />
      {children}
    </SEOContext.Provider>
  );
};

export const useSEO = () => {
  const context = useContext(SEOContext);
  if (!context) {
    throw new Error('useSEO must be used within an SEOProvider');
  }
  return context;
};

export const SEOHead: React.FC<{
  meta: SectionSEOMetadata;
  isHome?: boolean;
  siteName?: string;
  ogImage?: string;
  canonicalBase?: string;
  cms?: CmsContextValue;
  ogType?: string;
  breadcrumbs?: BreadcrumbItem[];
  articleMeta?: ArticleMeta;
  extraJsonLd?: (ctx: {
    origin: string;
    canonicalUrl: string;
    ogImageUrl: string;
  }) => Array<Record<string, unknown>>;
}> = ({
  meta,
  isHome = false,
  siteName = 'DevCenterPoint',
  ogImage = '/og-image.png',
  canonicalBase = DEFAULT_ORIGIN,
  cms,
  ogType = 'website',
  breadcrumbs,
  articleMeta,
  extraJsonLd,
}) => {
  const origin = (canonicalBase || DEFAULT_ORIGIN).replace(/\/+$/, '');
  const canonicalUrl = normalizeCanonical(origin, isHome ? '/' : meta.hash);
  const ogImageUrl = toAbsoluteUrl(ogImage || '/og-image.png', origin);
  const logoUrl = `${origin}/apple-touch-icon.png`;

  const jsonLd = useMemo(() => {
    const setting = (key: string, fallback = '') => cms?.getSetting(key, fallback) ?? fallback;

    const brand = setting('site_name', siteName) || siteName;
    const contactEmail = setting('contact_email', 'hello@devcenterpoint.com');
    const contactPhone = setting('whatsapp_number', '+880 1614-430525');
    const founderName = setting('founder_name', 'Mushfiqur Rahman Aayan');
    const founderUrl = setting('founder_portfolio_url', '');

    const sameAs = [
      setting('social_linkedin', 'https://linkedin.com/company/devcenterpoint'),
      setting('social_github', 'https://github.com/DevCenterPoint'),
      setting('social_x', setting('social_twitter', '')),
      setting('social_youtube', ''),
      setting('social_instagram', ''),
      setting('social_facebook', ''),
    ]
      .map((u) => u.trim())
      .filter((u) => /^https?:\/\/\S+\.\S+/.test(u));

    const capabilities = (cms?.capabilities ?? []) as Array<{
      title?: string;
      tagline?: string;
      description?: string;
      slug?: string;
    }>;
    const offers = capabilities
      .filter((c) => c.title)
      .map((c) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: c.title,
          ...(c.slug ? { url: `${origin}/services/${c.slug}` } : {}),
          description: (c.tagline || c.description || '').slice(0, 300),
        },
      }));

    const faqs = (cms?.faqs ?? []) as Array<{ question?: string; answer?: string }>;
    const projects = (cms?.projects ?? []) as Array<{
      title?: string;
      slug?: string;
      category?: string;
      tagline?: string;
      summary?: string;
      overview?: string;
      live_url?: string;
    }>;

    const breadcrumbList = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${origin}/`,
      },
      ...(breadcrumbs && breadcrumbs.length > 0
        ? breadcrumbs.map((crumb, idx) => ({
            '@type': 'ListItem',
            position: idx + 2,
            name: crumb.name,
            item: crumb.path ? normalizeCanonical(origin, crumb.path) : canonicalUrl,
          }))
        : !isHome && meta.hash && meta.hash !== '/'
          ? [
              {
                '@type': 'ListItem',
                position: 2,
                name: meta.title.split('—')[0].split('|')[0].trim(),
                item: canonicalUrl,
              },
            ]
          : []),
    ];

    const areaServed = [
      'Bangladesh',
      'United States',
      'United Kingdom',
      'European Union',
      'Asia-Pacific',
      'Worldwide',
    ];

    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          '@id': `${origin}/#founder`,
          name: founderName,
          jobTitle: 'Founder & Principal Systems Architect',
          ...(founderUrl && /^https?:\/\//.test(founderUrl) ? { url: founderUrl } : {}),
          worksFor: { '@id': `${origin}/#organization` },
        },
        {
          '@type': 'Organization',
          '@id': `${origin}/#organization`,
          name: brand,
          url: `${origin}/`,
          logo: {
            '@type': 'ImageObject',
            url: logoUrl,
            width: 180,
            height: 180,
          },
          image: `${origin}/og-image.png`,
          slogan: 'We turn inefficient business processes into software.',
          description:
            'DevCenterPoint is a custom software studio headquartered in Dhaka, Bangladesh, building business automation, custom web portals, ERP systems, and practical AI solutions for clients worldwide.',
          founder: { '@id': `${origin}/#founder` },
          ...(contactEmail ? { email: contactEmail } : {}),
          ...(sameAs.length ? { sameAs } : {}),
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'sales',
            email: contactEmail,
            telephone: contactPhone,
            availableLanguage: ['English', 'Bengali'],
            areaServed,
          },
          knowsAbout: [
            'Business Process Automation',
            'Custom Software Development',
            'Enterprise ERP Systems',
            'Web Application Development',
            'Healthcare Queue Systems',
            'E-Commerce & Payment Integration',
            'Applied AI Workflows',
          ],
          areaServed,
        },
        {
          '@type': 'ProfessionalService',
          '@id': `${origin}/#service-studio`,
          name: `${brand} — Custom Business Software`,
          url: `${origin}/`,
          image: `${origin}/og-image.png`,
          ...(contactEmail ? { email: contactEmail } : {}),
          telephone: contactPhone,
          parentOrganization: { '@id': `${origin}/#organization` },
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Dhaka',
            addressRegion: 'Dhaka Division',
            addressCountry: 'BD',
          },
          geo: {
            '@type': 'GeoCoordinates',
            latitude: 23.8103,
            longitude: 90.4125,
          },
          areaServed,
          ...(isHome && offers.length
            ? {
                hasOfferCatalog: {
                  '@type': 'OfferCatalog',
                  name: `${brand} Services`,
                  itemListElement: offers,
                },
              }
            : {}),
        },
        {
          '@type': 'WebSite',
          '@id': `${origin}/#website`,
          url: `${origin}/`,
          name: brand,
          inLanguage: 'en',
          publisher: { '@id': `${origin}/#organization` },
          description:
            'We turn inefficient business processes into software. Business automation, custom software, and intelligent systems.',
        },
        {
          '@type': 'WebPage',
          '@id': `${canonicalUrl}#webpage`,
          url: canonicalUrl,
          name: meta.title,
          description: meta.description,
          inLanguage: 'en',
          isPartOf: { '@id': `${origin}/#website` },
          about: { '@id': `${origin}/#organization` },
          breadcrumb: { '@id': `${canonicalUrl}#breadcrumbs` },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${canonicalUrl}#breadcrumbs`,
          itemListElement: breadcrumbList,
        },
        // Homepage-only structured data — emitted ONLY where the content is visibly rendered.
        ...(isHome && faqs.length
          ? [
              {
                '@type': 'FAQPage',
                '@id': `${origin}/#faqpage`,
                mainEntity: faqs
                  .filter((f) => f.question && f.answer)
                  .map((f) => ({
                    '@type': 'Question',
                    name: f.question,
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: f.answer,
                    },
                  })),
              },
            ]
          : []),
        ...(isHome && projects.length
          ? [
              {
                '@type': 'ItemList',
                '@id': `${origin}/#case-studies`,
                name: `${brand} Selected Work`,
                itemListElement: projects
                  .filter((p) => p.title)
                  .map((p, idx) => ({
                    '@type': 'ListItem',
                    position: idx + 1,
                    item: {
                      '@type': 'SoftwareApplication',
                      name: p.title,
                      applicationCategory: p.category || 'BusinessApplication',
                      operatingSystem: 'Web Browser',
                      description: (p.summary || p.tagline || p.overview || '').slice(0, 300),
                      url: p.slug ? `${origin}/work/${p.slug}` : p.live_url || `${origin}/work`,
                    },
                  })),
              },
            ]
          : []),
        ...(isHome && setting('hero_video_enabled', 'true') !== 'false'
          ? [
              {
                '@type': 'VideoObject',
                '@id': `${origin}/#overview-video`,
                name: `${brand} — Studio Overview`,
                description: setting(
                  'hero_video_caption',
                  'How DevCenterPoint builds practical business software.'
                ),
                thumbnailUrl: `${origin}/og-image.png`,
                uploadDate: '2026-01-01T00:00:00+06:00',
                contentUrl: `${origin}${setting('hero_video_url', '/launch_video.mp4')}`,
                embedUrl: `${origin}/`,
                publisher: { '@id': `${origin}/#organization` },
              },
            ]
          : []),
        ...(extraJsonLd ? extraJsonLd({ origin, canonicalUrl, ogImageUrl }) : []),
      ],
    };
  }, [cms, origin, canonicalUrl, ogImageUrl, logoUrl, siteName, meta.title, meta.description, meta.hash, isHome, breadcrumbs, extraJsonLd]);

  const videoUrl = cms?.getSetting('hero_video_url', '/launch_video.mp4') || '/launch_video.mp4';
  const showVideoOg = isHome && cms?.getSetting('hero_video_enabled', 'true') !== 'false';

  return (
    <Head>
      <title>{meta.title}</title>

      {/* Primary Meta Tags */}
      <meta name="description" content={meta.description} head-key="description" />
      <meta
        name="robots"
        content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
        head-key="robots"
      />
      <link rel="canonical" href={canonicalUrl} head-key="canonical" />

      {/* Language alternates (English-only today; expand when /bn launches) */}
      <link rel="alternate" hrefLang="en" href={canonicalUrl} head-key="hreflang-en" />
      <link rel="alternate" hrefLang="x-default" href={canonicalUrl} head-key="hreflang-x-default" />

      {/* Standard Attribution */}
      <meta name="author" content={articleMeta?.author || 'Mushfiqur Rahman Aayan'} head-key="author" />
      <meta name="publisher" content="DevCenterPoint" head-key="publisher" />

      {/* Open Graph */}
      <meta property="og:type" content={ogType} head-key="og:type" />
      <meta property="og:site_name" content={siteName} head-key="og:site_name" />
      <meta property="og:locale" content="en_US" head-key="og:locale" />
      <meta property="og:title" content={meta.title} head-key="og:title" />
      <meta property="og:description" content={meta.description} head-key="og:description" />
      <meta property="og:url" content={canonicalUrl} head-key="og:url" />
      <meta property="og:image" content={ogImageUrl} head-key="og:image" />
      <meta property="og:image:width" content="1200" head-key="og:image:width" />
      <meta property="og:image:height" content="630" head-key="og:image:height" />

      {/* Article-specific Open Graph tags */}
      {ogType === 'article' && articleMeta?.publishedTime && (
        <meta property="article:published_time" content={articleMeta.publishedTime} head-key="article:published_time" />
      )}
      {ogType === 'article' && articleMeta?.modifiedTime && (
        <meta property="article:modified_time" content={articleMeta.modifiedTime} head-key="article:modified_time" />
      )}
      {ogType === 'article' && articleMeta?.section && (
        <meta property="article:section" content={articleMeta.section} head-key="article:section" />
      )}
      {ogType === 'article' && articleMeta?.author && (
        <meta property="article:author" content={articleMeta.author} head-key="article:author" />
      )}

      {/* Homepage Video Open Graph Tags */}
      {showVideoOg && (
        <>
          <meta property="og:video" content={toAbsoluteUrl(videoUrl, origin)} head-key="og:video" />
          <meta property="og:video:secure_url" content={toAbsoluteUrl(videoUrl, origin)} head-key="og:video:secure" />
          <meta property="og:video:type" content="video/mp4" head-key="og:video:type" />
          <meta property="og:video:width" content="1920" head-key="og:video:width" />
          <meta property="og:video:height" content="1080" head-key="og:video:height" />
        </>
      )}

      {/* Twitter / X Cards */}
      <meta name="twitter:card" content="summary_large_image" head-key="twitter:card" />
      <meta name="twitter:site" content="@devcenterpoint" head-key="twitter:site" />
      <meta name="twitter:title" content={meta.title} head-key="twitter:title" />
      <meta name="twitter:description" content={meta.description} head-key="twitter:description" />
      <meta name="twitter:image" content={ogImageUrl} head-key="twitter:image" />

      {/* Schema.org JSON-LD */}
      <script type="application/ld+json" head-key="jsonld">
        {JSON.stringify(jsonLd)}
      </script>
    </Head>
  );
};
