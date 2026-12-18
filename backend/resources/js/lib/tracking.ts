declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Array<Record<string, unknown> | IArguments>;
    __dcpTrackingConfig?: {
      excluded?: boolean;
      meta_pixel_enabled?: boolean;
      meta_pixel_id?: string;
      meta_pixel_track_spa_pageview?: boolean;
      ga4_enabled?: boolean;
      ga4_measurement_id?: string;
      gtm_enabled?: boolean;
      gtm_container_id?: string;
      cookie_consent_enabled?: boolean;
    };
    __dcpConsentState?: string;
  }
}

export interface TrackingContextPayload {
  tracking_event_id: string;
  event_source_url: string;
  fbp: string | null;
  fbc: string | null;
  ga_client_id: string | null;
}

const CONSENT_STORAGE_KEY = 'dcp_consent';

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match && match[1] ? decodeURIComponent(match[1]) : null;
}

function isExcludedEnvironment(): boolean {
  if (typeof window === 'undefined') return true;
  if (window.__dcpTrackingConfig?.excluded) return true;
  const path = window.location.pathname || '/';
  return (
    path.startsWith('/admin') ||
    path.startsWith('/super-admin') ||
    path.startsWith('/dashboard') ||
    path.startsWith('/profile')
  );
}

export function generateEventId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `evt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getTrackingContext(eventId?: string): TrackingContextPayload {
  return {
    tracking_event_id: eventId || generateEventId(),
    event_source_url: typeof window !== 'undefined' ? window.location.href : '',
    fbp: readCookie('_fbp'),
    fbc: readCookie('_fbc'),
    ga_client_id: readCookie('_ga'),
  };
}

function pushDataLayer(payload: Record<string, unknown>): void {
  if (typeof window === 'undefined' || isExcludedEnvironment()) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

function fireGtag(eventName: string, params?: Record<string, unknown>): void {
  if (typeof window === 'undefined' || isExcludedEnvironment()) return;
  const cfg = window.__dcpTrackingConfig;
  if (!cfg?.ga4_enabled && !cfg?.gtm_enabled) return;
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params || {});
  }
}

function fireFbq(
  method: 'track' | 'trackCustom' | 'consent',
  eventName: string,
  params?: Record<string, unknown>,
  options?: { eventID?: string },
): void {
  if (typeof window === 'undefined' || isExcludedEnvironment()) return;
  if (typeof window.fbq !== 'function') return;
  if (options?.eventID) {
    window.fbq(method, eventName, params || {}, { eventID: options.eventID });
  } else if (params) {
    window.fbq(method, eventName, params);
  } else {
    window.fbq(method, eventName);
  }
}

export function trackPageView(url: string, title?: string): void {
  if (isExcludedEnvironment()) return;
  const cfg = window.__dcpTrackingConfig;
  const eventId = generateEventId();

  if (cfg?.meta_pixel_enabled && cfg?.meta_pixel_track_spa_pageview !== false) {
    fireFbq('track', 'PageView', {}, { eventID: eventId });
  }

  if (cfg?.ga4_enabled && cfg?.ga4_measurement_id) {
    fireGtag('page_view', {
      page_location: typeof window !== 'undefined' ? window.location.href : url,
      page_path: url,
      page_title: title || (typeof document !== 'undefined' ? document.title : ''),
    });
  }

  if (cfg?.gtm_enabled) {
    pushDataLayer({
      event: 'spa_page_view',
      page_path: url,
      page_title: title || (typeof document !== 'undefined' ? document.title : ''),
      event_id: eventId,
    });
  }
}

export function trackViewContent(params: {
  contentName: string;
  contentCategory: string;
  contentId?: string;
}): void {
  if (isExcludedEnvironment()) return;
  const eventId = generateEventId();

  fireFbq(
    'track',
    'ViewContent',
    {
      content_name: params.contentName,
      content_category: params.contentCategory,
      content_ids: params.contentId ? [params.contentId] : undefined,
    },
    { eventID: eventId },
  );

  fireGtag('view_item', {
    item_id: params.contentId || params.contentName,
    item_name: params.contentName,
    item_category: params.contentCategory,
  });

  pushDataLayer({
    event: 'view_content',
    content_name: params.contentName,
    content_category: params.contentCategory,
    content_id: params.contentId,
    event_id: eventId,
  });
}

export function trackLead(
  eventId: string,
  params: { projectType: string; budgetRange?: string },
): void {
  if (isExcludedEnvironment()) return;

  fireFbq(
    'track',
    'Lead',
    {
      content_name: params.projectType,
      content_category: 'Project Inquiry',
      budget_range: params.budgetRange,
    },
    { eventID: eventId },
  );

  fireGtag('generate_lead', {
    event_id: eventId,
    project_type: params.projectType,
    budget_range: params.budgetRange,
  });

  pushDataLayer({
    event: 'lead_submitted',
    event_id: eventId,
    project_type: params.projectType,
    budget_range: params.budgetRange,
  });
}

export function trackSubscribe(eventId: string): void {
  if (isExcludedEnvironment()) return;

  fireFbq(
    'track',
    'Subscribe',
    {
      content_name: 'Engineering Dispatch Newsletter',
      content_category: 'Newsletter',
    },
    { eventID: eventId },
  );

  fireGtag('sign_up', {
    method: 'newsletter',
    event_id: eventId,
  });

  pushDataLayer({
    event: 'newsletter_subscribed',
    event_id: eventId,
  });
}

export function trackContactWhatsApp(location: string): void {
  if (isExcludedEnvironment()) return;
  const eventId = generateEventId();

  fireFbq(
    'track',
    'Contact',
    {
      content_name: 'WhatsApp Consultation',
      content_category: location,
    },
    { eventID: eventId },
  );

  fireGtag('contact_whatsapp', {
    location,
    event_id: eventId,
  });

  pushDataLayer({
    event: 'contact_whatsapp',
    location,
    event_id: eventId,
  });
}

export function trackScheduleBooking(location: string): void {
  if (isExcludedEnvironment()) return;
  const eventId = generateEventId();

  fireFbq(
    'track',
    'Schedule',
    {
      content_name: 'Cal.com Consultation',
      content_category: location,
    },
    { eventID: eventId },
  );

  fireGtag('book_consultation', {
    location,
    event_id: eventId,
  });

  pushDataLayer({
    event: 'book_consultation',
    location,
    event_id: eventId,
  });
}

export function trackSandboxOpen(location = 'site_action'): void {
  if (isExcludedEnvironment()) return;
  trackViewContent({
    contentName: 'Interactive Client Demo Sandbox',
    contentCategory: location,
    contentId: 'sandbox-modal',
  });
}

export function getStoredConsent(): 'granted' | 'denied' | null {
  if (typeof window === 'undefined') return null;
  const cookieVal = readCookie(CONSENT_STORAGE_KEY);
  if (cookieVal === 'granted' || cookieVal === 'denied') return cookieVal;
  try {
    const lsVal = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (lsVal === 'granted' || lsVal === 'denied') return lsVal;
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function applyConsentState(granted: boolean): void {
  if (typeof window === 'undefined') return;
  const state = granted ? 'granted' : 'denied';
  window.__dcpConsentState = state;

  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, state);
  } catch {
    // Ignore storage errors
  }

  const maxAge = 60 * 60 * 24 * 180; // 180 days
  document.cookie = `${CONSENT_STORAGE_KEY}=${state}; path=/; max-age=${maxAge}; SameSite=Lax`;

  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', {
      ad_storage: state,
      analytics_storage: state,
      ad_user_data: state,
      ad_personalization: state,
    });
  }

  if (typeof window.fbq === 'function') {
    window.fbq('consent', granted ? 'grant' : 'revoke');
  }

  pushDataLayer({
    event: 'consent_updated',
    consent_state: state,
  });
}
