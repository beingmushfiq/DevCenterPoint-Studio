import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import {
  Activity,
  BarChart3,
  Check,
  Code,
  Eye,
  Lock,
  Plus,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';

interface TrackingSettings {
  meta_pixel_enabled: string;
  meta_pixel_id: string;
  meta_pixel_track_spa_pageview: string;
  meta_pixel_advanced_matching: string;
  meta_capi_enabled: string;
  meta_capi_has_token: boolean;
  meta_capi_token_preview: string;
  meta_capi_test_event_code: string;
  meta_capi_dispatch_mode: string;
  meta_capi_graph_version: string;
  ga4_enabled: string;
  ga4_measurement_id: string;
  ga4_has_api_secret: boolean;
  ga4_api_secret_preview: string;
  gtm_enabled: string;
  gtm_container_id: string;
  tracking_exclude_admins: string;
  cookie_consent_enabled: string;
  cookie_consent_title: string;
  cookie_consent_message: string;
  cookie_consent_privacy_url: string;
}

type CustomScriptCard = {
  id: string;
  name: string;
  placement: 'head' | 'body_start' | 'body_end';
  enabled: boolean;
  notes: string;
  code: string;
};

interface TrackingEventLogRow {
  id: number;
  provider: string;
  event_name: string;
  event_id: string | null;
  status: 'success' | 'failed' | 'skipped';
  http_status: number | null;
  is_test: boolean;
  payload_summary: Record<string, unknown> | null;
  response_body: string | null;
  error_message: string | null;
  created_at: string;
}

interface Props {
  trackingSettings: TrackingSettings;
  customScripts: CustomScriptCard[];
  canEditScripts: boolean;
  logs: TrackingEventLogRow[];
  stats: {
    total_24h: number;
    success_24h: number;
    failed_24h: number;
  };
}

type TrackingTab = 'meta' | 'google' | 'scripts' | 'privacy' | 'logs';

export default function TrackingIndex({
  trackingSettings,
  customScripts,
  canEditScripts,
  logs,
  stats,
}: Props) {
  const [activeTab, setActiveTab] = useState<TrackingTab>('meta');

  const [form, setForm] = useState({
    meta_pixel_enabled: trackingSettings.meta_pixel_enabled,
    meta_pixel_id: trackingSettings.meta_pixel_id,
    meta_pixel_track_spa_pageview: trackingSettings.meta_pixel_track_spa_pageview,
    meta_pixel_advanced_matching: trackingSettings.meta_pixel_advanced_matching,
    meta_capi_enabled: trackingSettings.meta_capi_enabled,
    meta_capi_access_token: '',
    clear_meta_capi_token: false,
    meta_capi_test_event_code: trackingSettings.meta_capi_test_event_code,
    meta_capi_dispatch_mode: trackingSettings.meta_capi_dispatch_mode || 'after_response',
    meta_capi_graph_version: trackingSettings.meta_capi_graph_version || 'v21.0',
    ga4_enabled: trackingSettings.ga4_enabled,
    ga4_measurement_id: trackingSettings.ga4_measurement_id,
    ga4_api_secret: '',
    clear_ga4_api_secret: false,
    gtm_enabled: trackingSettings.gtm_enabled,
    gtm_container_id: trackingSettings.gtm_container_id,
    tracking_exclude_admins: trackingSettings.tracking_exclude_admins,
    cookie_consent_enabled: trackingSettings.cookie_consent_enabled,
    cookie_consent_title: trackingSettings.cookie_consent_title,
    cookie_consent_message: trackingSettings.cookie_consent_message,
    cookie_consent_privacy_url: trackingSettings.cookie_consent_privacy_url,
  });

  const [scripts, setScripts] = useState<CustomScriptCard[]>(customScripts || []);
  const [savingProviders, setSavingProviders] = useState(false);
  const [savingScripts, setSavingScripts] = useState(false);
  const [testingProvider, setTestingProvider] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [expandedLogId, setExpandedLogId] = useState<number | null>(null);

  const setField = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveProviders = (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProviders(true);
    setSaveFeedback(null);

    router.post('/admin/tracking/providers', form, {
      preserveScroll: true,
      onSuccess: () => {
        setSavingProviders(false);
        setForm((prev) => ({
          ...prev,
          meta_capi_access_token: '',
          clear_meta_capi_token: false,
          ga4_api_secret: '',
          clear_ga4_api_secret: false,
        }));
        setSaveFeedback('Provider settings saved.');
        setTimeout(() => setSaveFeedback(null), 3500);
      },
      onError: () => setSavingProviders(false),
    });
  };

  const handleSaveScripts = () => {
    if (!canEditScripts) return;
    setSavingScripts(true);
    setSaveFeedback(null);

    router.post(
      '/admin/tracking/custom-scripts',
      { scripts },
      {
        preserveScroll: true,
        onSuccess: () => {
          setSavingScripts(false);
          setSaveFeedback('Custom tracking scripts updated.');
          setTimeout(() => setSaveFeedback(null), 3500);
        },
        onError: () => setSavingScripts(false),
      }
    );
  };

  const handleSendTest = (provider: 'meta_capi' | 'ga4_mp') => {
    setTestingProvider(provider);
    router.post(
      '/admin/tracking/test-event',
      {
        provider,
        test_event_code: form.meta_capi_test_event_code,
      },
      {
        preserveScroll: true,
        onFinish: () => setTestingProvider(null),
      }
    );
  };

  const handleClearLogs = () => {
    router.delete('/admin/tracking/logs', { preserveScroll: true });
  };

  const addScriptCard = () => {
    setScripts((prev) => [
      ...prev,
      {
        id: `script-${Date.now()}`,
        name: `Tracking Script #${prev.length + 1}`,
        placement: 'head',
        enabled: true,
        notes: '',
        code: '',
      },
    ]);
  };

  const updateScriptCard = (id: string, patch: Partial<CustomScriptCard>) => {
    setScripts((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const removeScriptCard = (id: string) => {
    setScripts((prev) => prev.filter((s) => s.id !== id));
  };

  const tabs: Array<{ id: TrackingTab; label: string; icon: React.ElementType }> = [
    { id: 'meta', label: 'Meta Pixel & CAPI', icon: Activity },
    { id: 'google', label: 'GA4 & Tag Manager', icon: BarChart3 },
    { id: 'scripts', label: 'Custom Scripts', icon: Code },
    { id: 'privacy', label: 'Privacy & Consent', icon: ShieldCheck },
    { id: 'logs', label: `Server Event Logs (${logs.length})`, icon: Clock },
  ];

  const isPixelReady = form.meta_pixel_enabled === 'true' && form.meta_pixel_id.trim() !== '';
  const isCapiReady =
    form.meta_capi_enabled === 'true' &&
    form.meta_pixel_id.trim() !== '' &&
    (trackingSettings.meta_capi_has_token || form.meta_capi_access_token.trim() !== '');
  const isGa4Ready = form.ga4_enabled === 'true' && form.ga4_measurement_id.trim() !== '';
  const isGtmReady = form.gtm_enabled === 'true' && form.gtm_container_id.trim() !== '';

  return (
    <AdminLayout title="Tracking & Analytics">
      <div className="space-y-6 max-w-6xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <div className="inline-flex items-center gap-2 text-[10px] font-mono font-bold text-blue-400 uppercase tracking-widest bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/20 mb-2">
              <Sparkles className="w-3 h-3 text-blue-400" />
              Telemetry & Attribution Engine
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2.5">
              <Activity className="w-7 h-7 text-blue-500" />
              Tracking &amp; Analytics
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              Manage Meta Pixel, Conversions API (CAPI) deduplication, GA4, Google Tag Manager, consent mode, and custom scripts.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {saveFeedback && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-2 rounded-xl border border-emerald-500/20">
                <Check className="w-4 h-4" /> {saveFeedback}
              </span>
            )}
            {activeTab !== 'scripts' && activeTab !== 'logs' && (
              <button
                type="button"
                onClick={handleSaveProviders}
                disabled={savingProviders}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{savingProviders ? 'Saving...' : 'Save Tracking Settings'}</span>
              </button>
            )}
            {activeTab === 'scripts' && canEditScripts && (
              <button
                type="button"
                onClick={handleSaveScripts}
                disabled={savingScripts}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{savingScripts ? 'Saving...' : 'Save Custom Scripts'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Status Summary Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="p-3.5 rounded-2xl bg-[#0c1017] border border-white/10">
            <div className="text-[10px] font-mono uppercase text-slate-400">Meta Pixel</div>
            <div className="mt-1 flex items-center justify-between">
              <span className={`text-xs font-bold ${isPixelReady ? 'text-emerald-400' : 'text-slate-500'}`}>
                {isPixelReady ? 'Active' : 'Inactive'}
              </span>
              <span className="text-[11px] font-mono text-slate-400 truncate max-w-[110px]">
                {form.meta_pixel_id || '—'}
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#0c1017] border border-white/10">
            <div className="text-[10px] font-mono uppercase text-slate-400">Meta CAPI</div>
            <div className="mt-1 flex items-center justify-between">
              <span className={`text-xs font-bold ${isCapiReady ? 'text-emerald-400' : 'text-slate-500'}`}>
                {isCapiReady ? 'Active' : 'Inactive'}
              </span>
              <span className="text-[11px] font-mono text-slate-400">{form.meta_capi_dispatch_mode}</span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#0c1017] border border-white/10">
            <div className="text-[10px] font-mono uppercase text-slate-400">Google Analytics 4</div>
            <div className="mt-1 flex items-center justify-between">
              <span className={`text-xs font-bold ${isGa4Ready ? 'text-emerald-400' : 'text-slate-500'}`}>
                {isGa4Ready ? 'Active' : 'Inactive'}
              </span>
              <span className="text-[11px] font-mono text-slate-400 truncate max-w-[100px]">
                {form.ga4_measurement_id || '—'}
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#0c1017] border border-white/10">
            <div className="text-[10px] font-mono uppercase text-slate-400">Tag Manager</div>
            <div className="mt-1 flex items-center justify-between">
              <span className={`text-xs font-bold ${isGtmReady ? 'text-emerald-400' : 'text-slate-500'}`}>
                {isGtmReady ? 'Active' : 'Inactive'}
              </span>
              <span className="text-[11px] font-mono text-slate-400 truncate max-w-[100px]">
                {form.gtm_container_id || '—'}
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#0c1017] border border-white/10 col-span-2 lg:col-span-1">
            <div className="text-[10px] font-mono uppercase text-slate-400">24h Server Events</div>
            <div className="mt-1 flex items-center gap-3 text-xs font-mono">
              <span className="text-emerald-400 font-bold">{stats.success_24h} ok</span>
              <span className={stats.failed_24h > 0 ? 'text-rose-400 font-bold' : 'text-slate-500'}>
                {stats.failed_24h} err
              </span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  active
                    ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40'
                    : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: META PIXEL & CAPI */}
        {activeTab === 'meta' && (
          <form onSubmit={handleSaveProviders} className="space-y-6">
            <div className="bg-[#0c1017] border border-white/10 rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                    Meta Pixel (Browser SDK)
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Tracks initial load + Inertia SPA route changes, ViewContent, Lead, Subscribe, Contact, and Schedule events.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.meta_pixel_enabled === 'true'}
                    onChange={(e) => setField('meta_pixel_enabled', e.target.checked ? 'true' : 'false')}
                    className="rounded border-white/20 bg-black/40 text-blue-600"
                  />
                  <span className="text-slate-200">Enable Meta Pixel</span>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Meta Pixel / Dataset ID</label>
                  <input
                    type="text"
                    value={form.meta_pixel_id}
                    onChange={(e) => setField('meta_pixel_id', e.target.value)}
                    placeholder="e.g. 123456789012345"
                    className="w-full p-2.5 bg-black/40 border border-white/10 rounded-xl text-white font-mono focus:outline-none focus:border-blue-500"
                  />
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    Numeric ID from Meta Events Manager (shared between Pixel and CAPI).
                  </span>
                </div>

                <div className="space-y-3 pt-1">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.meta_pixel_track_spa_pageview === 'true'}
                      onChange={(e) =>
                        setField('meta_pixel_track_spa_pageview', e.target.checked ? 'true' : 'false')
                      }
                      className="rounded border-white/20 bg-black/40 text-blue-600"
                    />
                    <span className="text-slate-200 font-medium">
                      Track PageView on Inertia SPA route transitions
                    </span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.meta_pixel_advanced_matching === 'true'}
                      onChange={(e) =>
                        setField('meta_pixel_advanced_matching', e.target.checked ? 'true' : 'false')
                      }
                      className="rounded border-white/20 bg-black/40 text-blue-600"
                    />
                    <span className="text-slate-200 font-medium">
                      Include SHA-256 PII &amp; _fbp/_fbc matching on CAPI events
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div className="bg-[#0c1017] border border-white/10 rounded-2xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                    Meta Conversions API (Server-Side + Deduplication)
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Fires server-side Lead &amp; Subscribe events with matching <code className="text-blue-400">event_id</code> so Meta deduplicates browser + server hits.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.meta_capi_enabled === 'true'}
                    onChange={(e) => setField('meta_capi_enabled', e.target.checked ? 'true' : 'false')}
                    className="rounded border-white/20 bg-black/40 text-blue-600"
                  />
                  <span className="text-slate-200">Enable Meta CAPI</span>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="md:col-span-2">
                  <label className="text-slate-300 font-semibold block mb-1">
                    CAPI System User Access Token
                    {trackingSettings.meta_capi_has_token && (
                      <span className="ml-2 text-emerald-400 font-mono text-[11px]">
                        Saved ({trackingSettings.meta_capi_token_preview})
                      </span>
                    )}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      value={form.meta_capi_access_token}
                      onChange={(e) => setField('meta_capi_access_token', e.target.value)}
                      placeholder={
                        trackingSettings.meta_capi_has_token
                          ? 'Leave blank to keep existing token, or paste a new token to replace'
                          : 'Paste Meta Conversions API access token (EAAB...)'
                      }
                      className="flex-1 p-2.5 bg-black/40 border border-white/10 rounded-xl text-white font-mono focus:outline-none focus:border-blue-500"
                    />
                    {trackingSettings.meta_capi_has_token && (
                      <label className="inline-flex items-center gap-1.5 px-3 rounded-xl bg-white/5 border border-white/10 text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.clear_meta_capi_token}
                          onChange={(e) => setField('clear_meta_capi_token', e.target.checked)}
                          className="rounded border-white/20 bg-black/40 text-rose-500"
                        />
                        <span>Clear</span>
                      </label>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">
                    Test Event Code (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.meta_capi_test_event_code}
                    onChange={(e) => setField('meta_capi_test_event_code', e.target.value)}
                    placeholder="e.g. TEST12345 (clear for production)"
                    className="w-full p-2.5 bg-black/40 border border-white/10 rounded-xl text-white font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">Dispatch Mode</label>
                    <select
                      value={form.meta_capi_dispatch_mode}
                      onChange={(e) => setField('meta_capi_dispatch_mode', e.target.value)}
                      className="w-full p-2.5 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="after_response">After Response (cPanel Recommended)</option>
                      <option value="queue">Laravel Queue (Needs Worker)</option>
                      <option value="sync">Synchronous (Blocking)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">Graph API Version</label>
                    <input
                      type="text"
                      value={form.meta_capi_graph_version}
                      onChange={(e) => setField('meta_capi_graph_version', e.target.value)}
                      placeholder="v21.0"
                      className="w-full p-2.5 bg-black/40 border border-white/10 rounded-xl text-white font-mono focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-white/10">
                <span className="text-[11px] text-slate-400">
                  Save settings first, then send a diagnostic test event to verify Meta Events Manager connectivity.
                </span>
                <button
                  type="button"
                  onClick={() => handleSendTest('meta_capi')}
                  disabled={testingProvider === 'meta_capi'}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 text-blue-400" />
                  <span>{testingProvider === 'meta_capi' ? 'Sending...' : 'Send Test CAPI Event'}</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* TAB 2: GA4 & GTM */}
        {activeTab === 'google' && (
          <form onSubmit={handleSaveProviders} className="space-y-6">
            <div className="bg-[#0c1017] border border-white/10 rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                    Google Analytics 4 (GA4 + Measurement Protocol)
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Injects <code className="text-blue-400">gtag.js</code>, fires SPA <code className="text-blue-400">page_view</code> &amp; conversion events, and optionally posts server-side hits.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.ga4_enabled === 'true'}
                    onChange={(e) => setField('ga4_enabled', e.target.checked ? 'true' : 'false')}
                    className="rounded border-white/20 bg-black/40 text-blue-600"
                  />
                  <span className="text-slate-200">Enable GA4</span>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">GA4 Measurement ID</label>
                  <input
                    type="text"
                    value={form.ga4_measurement_id}
                    onChange={(e) => setField('ga4_measurement_id', e.target.value)}
                    placeholder="G-XXXXXXXXXX"
                    className="w-full p-2.5 bg-black/40 border border-white/10 rounded-xl text-white font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">
                    Measurement Protocol API Secret (Optional Server-Side)
                    {trackingSettings.ga4_has_api_secret && (
                      <span className="ml-2 text-emerald-400 font-mono text-[11px]">
                        Saved ({trackingSettings.ga4_api_secret_preview})
                      </span>
                    )}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      value={form.ga4_api_secret}
                      onChange={(e) => setField('ga4_api_secret', e.target.value)}
                      placeholder={
                        trackingSettings.ga4_has_api_secret
                          ? 'Leave blank to keep existing secret'
                          : 'Paste GA4 Admin -> Data Streams -> Measurement Protocol secret'
                      }
                      className="flex-1 p-2.5 bg-black/40 border border-white/10 rounded-xl text-white font-mono focus:outline-none focus:border-blue-500"
                    />
                    {trackingSettings.ga4_has_api_secret && (
                      <label className="inline-flex items-center gap-1.5 px-3 rounded-xl bg-white/5 border border-white/10 text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.clear_ga4_api_secret}
                          onChange={(e) => setField('clear_ga4_api_secret', e.target.checked)}
                          className="rounded border-white/20 bg-black/40 text-rose-500"
                        />
                        <span>Clear</span>
                      </label>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-white/10">
                <span className="text-[11px] text-slate-400">
                  Validates Measurement ID + API Secret against Google Analytics <code className="text-slate-300">/debug/mp/collect</code>.
                </span>
                <button
                  type="button"
                  onClick={() => handleSendTest('ga4_mp')}
                  disabled={testingProvider === 'ga4_mp'}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{testingProvider === 'ga4_mp' ? 'Testing...' : 'Test GA4 Measurement Protocol'}</span>
                </button>
              </div>
            </div>

            <div className="bg-[#0c1017] border border-white/10 rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                    Google Tag Manager (GTM)
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Injects GTM in <code className="text-blue-400">&lt;head&gt;</code> &amp; <code className="text-blue-400">&lt;noscript&gt;</code> in <code className="text-blue-400">&lt;body&gt;</code>, and pushes structured SPA events to <code className="text-blue-400">window.dataLayer</code>.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.gtm_enabled === 'true'}
                    onChange={(e) => setField('gtm_enabled', e.target.checked ? 'true' : 'false')}
                    className="rounded border-white/20 bg-black/40 text-blue-600"
                  />
                  <span className="text-slate-200">Enable GTM</span>
                </label>
              </div>

              <div className="text-xs max-w-md">
                <label className="text-slate-300 font-semibold block mb-1">GTM Container ID</label>
                <input
                  type="text"
                  value={form.gtm_container_id}
                  onChange={(e) => setField('gtm_container_id', e.target.value)}
                  placeholder="GTM-XXXXXXX"
                  className="w-full p-2.5 bg-black/40 border border-white/10 rounded-xl text-white font-mono focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </form>
        )}

        {/* TAB 3: CUSTOM TRACKING SCRIPTS */}
        {activeTab === 'scripts' && (
          <div className="space-y-4">
            <div className="bg-[#0c1017] border border-white/10 rounded-2xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Code className="w-4 h-4 text-pink-400" />
                    Custom Tracking Scripts
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Named script blocks injected exclusively on public routes (excluded from /admin and auth pages).
                  </p>
                </div>

                {canEditScripts ? (
                  <button
                    type="button"
                    onClick={addScriptCard}
                    className="px-3.5 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Script Card</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs font-semibold">
                    <Lock className="w-3.5 h-3.5" />
                    Superadmin required to edit raw scripts
                  </span>
                )}
              </div>

              {scripts.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-400 border border-dashed border-white/10 rounded-xl">
                  No custom tracking scripts configured yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {scripts.map((script) => (
                    <div
                      key={script.id}
                      className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-3"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center text-xs">
                        <div className="md:col-span-5">
                          <label className="text-[11px] text-slate-400 block mb-1">Script Name</label>
                          <input
                            type="text"
                            disabled={!canEditScripts}
                            value={script.name}
                            onChange={(e) => updateScriptCard(script.id, { name: e.target.value })}
                            className="w-full p-2 bg-black/40 border border-white/10 rounded-lg text-white disabled:opacity-60"
                          />
                        </div>

                        <div className="md:col-span-3">
                          <label className="text-[11px] text-slate-400 block mb-1">Placement</label>
                          <select
                            disabled={!canEditScripts}
                            value={script.placement}
                            onChange={(e) =>
                              updateScriptCard(script.id, {
                                placement: e.target.value as CustomScriptCard['placement'],
                              })
                            }
                            className="w-full p-2 bg-black/40 border border-white/10 rounded-lg text-white disabled:opacity-60"
                          >
                            <option value="head">&lt;head&gt;</option>
                            <option value="body_start">&lt;body&gt; Start</option>
                            <option value="body_end">&lt;body&gt; End</option>
                          </select>
                        </div>

                        <div className="md:col-span-2 flex items-center gap-2 pt-4">
                          <input
                            type="checkbox"
                            disabled={!canEditScripts}
                            checked={script.enabled}
                            onChange={(e) => updateScriptCard(script.id, { enabled: e.target.checked })}
                            className="rounded border-white/20 bg-black/40 text-blue-600"
                          />
                          <span className="text-slate-200 font-semibold">
                            {script.enabled ? 'Enabled' : 'Disabled'}
                          </span>
                        </div>

                        <div className="md:col-span-2 flex justify-end pt-4">
                          {canEditScripts && (
                            <button
                              type="button"
                              onClick={() => removeScriptCard(script.id)}
                              className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 cursor-pointer"
                              title="Delete script card"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="text-xs">
                        <label className="text-[11px] text-slate-400 block mb-1">Notes (Optional)</label>
                        <input
                          type="text"
                          disabled={!canEditScripts}
                          value={script.notes}
                          onChange={(e) => updateScriptCard(script.id, { notes: e.target.value })}
                          placeholder="e.g. Microsoft Clarity heatmap or Hotjar snippet"
                          className="w-full p-2 bg-black/40 border border-white/10 rounded-lg text-slate-200 disabled:opacity-60"
                        />
                      </div>

                      {canEditScripts && (
                        <div className="text-xs">
                          <label className="text-[11px] text-slate-400 block mb-1">HTML / Script Snippet</label>
                          <textarea
                            rows={5}
                            value={script.code}
                            onChange={(e) => updateScriptCard(script.id, { code: e.target.value })}
                            placeholder="<script>...</script>"
                            className="w-full p-2.5 bg-black/60 border border-white/10 rounded-xl text-emerald-300 font-mono text-xs focus:outline-none focus:border-blue-500"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: PRIVACY & CONSENT */}
        {activeTab === 'privacy' && (
          <form onSubmit={handleSaveProviders} className="space-y-6">
            <div className="bg-[#0c1017] border border-white/10 rounded-2xl p-6 space-y-5 text-xs">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider border-b border-white/10 pb-3 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Traffic Exclusion &amp; Cookie Consent Mode
              </h2>

              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-black/30 border border-white/10 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.tracking_exclude_admins === 'true'}
                  onChange={(e) =>
                    setField('tracking_exclude_admins', e.target.checked ? 'true' : 'false')
                  }
                  className="mt-0.5 rounded border-white/20 bg-black/40 text-blue-600"
                />
                <div>
                  <span className="text-slate-100 font-semibold block">
                    Exclude Logged-In Admin / Superadmin Sessions
                  </span>
                  <span className="text-slate-400 block mt-0.5">
                    /admin/* and auth routes are always excluded. Enabling this also skips tracking on public pages while you are signed in as an admin.
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-black/30 border border-white/10 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.cookie_consent_enabled === 'true'}
                  onChange={(e) =>
                    setField('cookie_consent_enabled', e.target.checked ? 'true' : 'false')
                  }
                  className="mt-0.5 rounded border-white/20 bg-black/40 text-blue-600"
                />
                <div>
                  <span className="text-slate-100 font-semibold block">
                    Enable Visitor Cookie Consent Banner (Google Consent Mode v2 &amp; Meta Pixel Consent Hold)
                  </span>
                  <span className="text-slate-400 block mt-0.5">
                    When disabled (default), tracking scripts fire immediately. When enabled, ad/analytics storage waits until the visitor clicks &ldquo;Accept Analytics&rdquo;.
                  </span>
                </div>
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Consent Banner Title</label>
                  <input
                    type="text"
                    value={form.cookie_consent_title}
                    onChange={(e) => setField('cookie_consent_title', e.target.value)}
                    className="w-full p-2.5 bg-black/40 border border-white/10 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Privacy Policy URL (Optional)</label>
                  <input
                    type="text"
                    value={form.cookie_consent_privacy_url}
                    onChange={(e) => setField('cookie_consent_privacy_url', e.target.value)}
                    placeholder="https://devcenterpoint.com/privacy"
                    className="w-full p-2.5 bg-black/40 border border-white/10 rounded-xl text-white"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-slate-300 font-semibold block mb-1">Consent Banner Message</label>
                  <textarea
                    rows={2}
                    value={form.cookie_consent_message}
                    onChange={(e) => setField('cookie_consent_message', e.target.value)}
                    className="w-full p-2.5 bg-black/40 border border-white/10 rounded-xl text-white"
                  />
                </div>
              </div>
            </div>
          </form>
        )}

        {/* TAB 5: EVENT LOGS */}
        {activeTab === 'logs' && (
          <div className="bg-[#0c1017] border border-white/10 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Recent Server-Side Delivery Logs
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Latest 50 Meta CAPI and GA4 Measurement Protocol dispatches with shared event_id for deduplication checks.
                </p>
              </div>
              {logs.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearLogs}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear Logs</span>
                </button>
              )}
            </div>

            {logs.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                No server-side tracking events recorded yet.
              </div>
            ) : (
              <div className="space-y-2">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl bg-black/30 border border-white/10 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        {log.status === 'success' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                        )}
                        <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 font-mono text-[11px] text-blue-300">
                          {log.provider}
                        </span>
                        <span className="font-bold text-white">{log.event_name}</span>
                        {log.is_test && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-mono text-[10px] uppercase">
                            Test
                          </span>
                        )}
                        {log.http_status && (
                          <span className="font-mono text-slate-400">HTTP {log.http_status}</span>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[11px] text-slate-500">
                          {new Date(log.created_at).toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedLogId(expandedLogId === log.id ? null : log.id)
                          }
                          className="text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{expandedLogId === log.id ? 'Hide' : 'Details'}</span>
                        </button>
                      </div>
                    </div>

                    {log.event_id && (
                      <div className="mt-1 font-mono text-[11px] text-slate-400">
                        event_id: {log.event_id}
                      </div>
                    )}

                    {log.error_message && (
                      <div className="mt-1 text-rose-300 font-mono text-[11px]">
                        {log.error_message}
                      </div>
                    )}

                    {expandedLogId === log.id && (
                      <div className="mt-3 pt-3 border-t border-white/10 space-y-2 font-mono text-[11px]">
                        {log.payload_summary && (
                          <div>
                            <div className="text-slate-400 mb-1">Payload Summary:</div>
                            <pre className="p-2 rounded-lg bg-black/50 text-slate-300 overflow-x-auto">
                              {JSON.stringify(log.payload_summary, null, 2)}
                            </pre>
                          </div>
                        )}
                        {log.response_body && (
                          <div>
                            <div className="text-slate-400 mb-1">Provider Response:</div>
                            <pre className="p-2 rounded-lg bg-black/50 text-emerald-300 overflow-x-auto whitespace-pre-wrap">
                              {log.response_body}
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
