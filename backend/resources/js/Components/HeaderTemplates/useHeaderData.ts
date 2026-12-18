import { useCms } from '../../Context/CmsContext';

export interface NavLink {
  label: string;
  href: string;
  note?: string;
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface HeaderData {
  brandName: string;
  navLinks: NavLink[];
  bookingUrl: string;
  bookingLabel: string;
  showBooking: boolean;
  whatsappUrl: string;
  whatsappLabel: string;
  emailUrl: string;
  emailLabel: string;
  githubUrl: string;
  linkedinUrl: string;
  founderUrl: string;
  template: string;
}

const PRUNED_ANCHORS = new Set(['/#architecture', '#architecture', '/#tech', '#tech', '/#metrics', '#metrics']);

const DEFAULT_NAV_LINKS: NavLink[] = [
  { label: 'Services', href: '/services' },
  { label: 'Work', href: '/work' },
  { label: 'Company Profile', href: '/company-profile' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/#contact' },
];

const DEFAULT_DRAWER_LINKS: NavLink[] = [
  { label: 'Services', href: '/services', note: 'Automation, custom software & AI' },
  { label: 'Selected Work', href: '/work', note: 'Delivered business systems' },
  { label: 'Company Profile', href: '/company-profile', note: 'Executive overview & PDF' },
  { label: 'Blog', href: '/blog', note: 'Practical guides & updates' },
  { label: 'How We Work', href: '/#process', note: '4 clear steps to launch' },
  { label: 'FAQ', href: '/#faq', note: 'Ownership, timelines & support' },
];

function parseJson<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

function sanitizeLinks(links: NavLink[], fallback: NavLink[]): NavLink[] {
  const cleaned = links.filter((link) => !PRUNED_ANCHORS.has(link.href));
  return cleaned.length > 0 ? cleaned : fallback;
}

export function useHeaderData(): HeaderData {
  const cms = useCms();

  const rawPhone = cms.getSetting('whatsapp_number', '+880 1614-430525');
  const whatsappNumber = rawPhone.replace(/[^0-9]/g, '');
  const whatsappMessage = encodeURIComponent(
    cms.getSetting('whatsapp_prefill_message', "Hi DevCenterPoint, I'd like to discuss a software project.")
  );

  const navLinks = sanitizeLinks(
    parseJson<NavLink[]>(cms.getSetting('header_nav_links', ''), DEFAULT_NAV_LINKS),
    DEFAULT_NAV_LINKS
  );
  const bookingUrl = cms.getSetting('booking_url', 'https://cal.com/devcenterpoint');
  const email = cms.getSetting('contact_email', 'hello@devcenterpoint.com');

  return {
    brandName: cms.getSetting('site_name', 'DevCenterPoint'),
    navLinks,
    bookingUrl,
    bookingLabel: cms.getSetting('booking_cta_label', 'Book a Call'),
    showBooking: cms.getSetting('booking_in_header', 'true') !== 'false' && bookingUrl !== '',
    whatsappUrl: `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`,
    whatsappLabel: rawPhone,
    emailUrl: `mailto:${email}`,
    emailLabel: email,
    githubUrl: cms.getSetting('social_github', 'https://github.com/DevCenterPoint'),
    linkedinUrl: cms.getSetting('social_linkedin', 'https://linkedin.com/company/devcenterpoint'),
    founderUrl: cms.getSetting('founder_portfolio_url', 'https://buildwithmushfiq.vercel.app'),
    template: cms.getSetting('header_template', 'glass-pill'),
  };
}

export function useHeaderDrawerLinks(): NavLink[] {
  const cms = useCms();
  return sanitizeLinks(
    parseJson<NavLink[]>(cms.getSetting('header_drawer_links', ''), DEFAULT_DRAWER_LINKS),
    DEFAULT_DRAWER_LINKS
  );
}
