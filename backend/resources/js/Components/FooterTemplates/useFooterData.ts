import { useCms } from '../../Context/CmsContext';
import type { NavLink } from '../HeaderTemplates/useHeaderData';

export interface FooterColumn {
  title: string;
  links: NavLink[];
}

export interface FooterLink {
  label: string;
  href: string;
  note?: string;
  accent?: string;
}

export type SocialPlatform = 'linkedin' | 'github' | 'x' | 'youtube' | 'instagram' | 'facebook';

export interface SocialChannel {
  name: string;
  handle: string;
  url: string;
  platform: SocialPlatform | string;
  accentHover?: string;
}

export interface FooterData {
  brandName: string;
  bio: string;
  statusLabel: string;
  contactEmail: string;
  contactPhone: string;
  whatsappUrl: string;
  address: string;
  copyrightText: string;
  tagline: string;
  columns: FooterColumn[];
  ecosystemLinks: FooterLink[];
  bookingUrl: string;
  bookingLabel: string;
  showBooking: boolean;
  founderName: string;
  founderUrl: string;
  githubUrl: string;
  socialGithub: string;
  socialLinkedin: string;
  socialTwitter: string;
  socialX: string;
  socialYoutube: string;
  socialInstagram: string;
  socialFacebook: string;
  socialNetwork: SocialChannel[];
  template: string;
}

const PRUNED_ANCHORS = new Set(['/#architecture', '#architecture', '/#tech', '#tech', '/#metrics', '#metrics']);

const DEFAULT_COLUMNS: FooterColumn[] = [
  {
    title: 'Company',
    links: [
      { label: 'Services', href: '/services' },
      { label: 'Selected Work', href: '/work' },
      { label: 'Company Profile (PDF)', href: '/company-profile' },
      { label: 'Blog', href: '/blog' },
    ],
  },
  {
    title: 'Working Together',
    links: [
      { label: 'How We Work', href: '/#process' },
      { label: 'Client Outcomes', href: '/#testimonials' },
      { label: 'Common Questions', href: '/#faq' },
      { label: 'Start a Project', href: '/#contact' },
    ],
  },
];

const DEFAULT_ECOSYSTEM: FooterLink[] = [
  { label: 'DevCenterPoint Website', href: 'https://devcenterpoint.com', note: 'devcenterpoint.com' },
  { label: 'ERP Software Demo', href: 'https://demoerp.devcenterpoint.com', note: 'Live preview' },
  { label: 'Clinic Queue Manager', href: 'https://serial.ferozamedicinecorner.com', note: 'Live system' },
  { label: 'Road Safety Movement', href: 'https://roadsafetymovement.org', note: 'Live platform' },
  { label: 'Qttenzy Smart Attendance', href: 'https://qttenzy.vercel.app', note: 'Live demo' },
];

function parseJson<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed as T;
    if (parsed && typeof parsed === 'object') return parsed as T;
    return fallback;
  } catch {
    return fallback;
  }
}

export function useFooterData(): FooterData {
  const cms = useCms();

  const rawPhone = cms.getSetting('whatsapp_number', '+880 1614-430525');
  const whatsappNumber = rawPhone.replace(/[^0-9]/g, '');
  const whatsappMessage = encodeURIComponent(
    cms.getSetting('whatsapp_prefill_message', "Hi DevCenterPoint, I'd like to discuss a software project.")
  );

  const rawColumns = parseJson<FooterColumn[]>(cms.getSetting('footer_columns', ''), DEFAULT_COLUMNS);
  const cleanedColumns = rawColumns
    .map((col) => ({
      ...col,
      links: Array.isArray(col.links)
        ? col.links.filter((link) => !PRUNED_ANCHORS.has(link.href))
        : [],
    }))
    .filter((col) => col.links.length > 0);

  const ecosystemLinks = parseJson<FooterLink[]>(cms.getSetting('footer_ecosystem_links', ''), DEFAULT_ECOSYSTEM);
  const bookingUrl = cms.getSetting('booking_url', 'https://cal.com/devcenterpoint');

  const socialLinkedin = cms.getSetting('social_linkedin', 'https://linkedin.com/company/devcenterpoint');
  const socialGithub = cms.getSetting('social_github', 'https://github.com/DevCenterPoint');
  const socialX = cms.getSetting('social_x', cms.getSetting('social_twitter', ''));
  const socialYoutube = cms.getSetting('social_youtube', '');
  const socialInstagram = cms.getSetting('social_instagram', '');
  const socialFacebook = cms.getSetting('social_facebook', '');

  const rawSocials: SocialChannel[] = [
    { name: 'LinkedIn', handle: '/company/devcenterpoint', url: socialLinkedin, platform: 'linkedin' },
    { name: 'GitHub', handle: '@DevCenterPoint', url: socialGithub, platform: 'github' },
    { name: 'X', handle: '@DevCenterPoint', url: socialX, platform: 'x' },
    { name: 'YouTube', handle: '@DevCenterPoint', url: socialYoutube, platform: 'youtube' },
    { name: 'Instagram', handle: '@devcenterpoint', url: socialInstagram, platform: 'instagram' },
    { name: 'Facebook', handle: '/DevCenterPoint', url: socialFacebook, platform: 'facebook' },
  ];

  const socialNetwork = rawSocials.filter((item) => Boolean(item.url));

  return {
    brandName: cms.getSetting('site_name', 'DevCenterPoint'),
    bio: cms.getSetting(
      'footer_bio',
      'Business automation, custom software, and intelligent systems built for real business operations—with full source code ownership.'
    ),
    statusLabel: cms.getSetting('footer_status_label', 'Accepting new projects'),
    contactEmail: cms.getSetting('contact_email', 'hello@devcenterpoint.com'),
    contactPhone: rawPhone,
    whatsappUrl: `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`,
    address: cms.getSetting('studio_location', 'Dhaka, Bangladesh · Serving global teams'),
    copyrightText: cms.getSetting('footer_copyright_text', ''),
    tagline: cms.getSetting('footer_tagline', 'We turn inefficient business processes into software.'),
    columns: cleanedColumns.length > 0 ? cleanedColumns : DEFAULT_COLUMNS,
    ecosystemLinks: ecosystemLinks.length > 0 ? ecosystemLinks : DEFAULT_ECOSYSTEM,
    bookingUrl,
    bookingLabel: cms.getSetting('booking_cta_label', 'Book a Call'),
    showBooking: cms.getSetting('booking_in_footer', 'true') !== 'false' && bookingUrl !== '',
    founderName: cms.getSetting('founder_name', 'Mushfiqur Rahman Aayan'),
    founderUrl: cms.getSetting('founder_portfolio_url', 'https://buildwithmushfiq.vercel.app'),
    githubUrl: socialGithub,
    socialGithub,
    socialLinkedin,
    socialTwitter: socialX,
    socialX,
    socialYoutube,
    socialInstagram,
    socialFacebook,
    socialNetwork,
    template: cms.getSetting('footer_template', 'four-column'),
  };
}
