<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use App\Models\TrackingEventLog;
use App\Services\Tracking\Ga4MeasurementProtocolService;
use App\Services\Tracking\MetaCapiService;
use App\Services\Tracking\TrackingConfig;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminTrackingController extends Controller
{
    public function index(Request $request, TrackingConfig $config): Response
    {
        $canEditScripts = $request->user()?->role === 'superadmin';
        $rawToken = $config->get('meta_capi_access_token');
        $rawGa4Secret = $config->get('ga4_api_secret');

        $scripts = $config->getCustomScripts();
        if (! $canEditScripts) {
            // Regular admins can see script titles/placements/status, not raw code
            $scripts = array_map(static fn (array $item) => [
                'id' => $item['id'],
                'name' => $item['name'],
                'placement' => $item['placement'],
                'enabled' => $item['enabled'],
                'notes' => $item['notes'],
                'code' => '',
            ], $scripts);
        }

        $since24h = now()->subDay();
        $stats = [
            'total_24h' => TrackingEventLog::where('created_at', '>=', $since24h)->count(),
            'success_24h' => TrackingEventLog::where('created_at', '>=', $since24h)->where('status', 'success')->count(),
            'failed_24h' => TrackingEventLog::where('created_at', '>=', $since24h)->where('status', 'failed')->count(),
        ];

        return Inertia::render('Admin/Tracking/Index', [
            'trackingSettings' => [
                'meta_pixel_enabled' => $config->isEnabled('meta_pixel_enabled') ? 'true' : 'false',
                'meta_pixel_id' => $config->get('meta_pixel_id'),
                'meta_pixel_track_spa_pageview' => $config->isEnabled('meta_pixel_track_spa_pageview', true) ? 'true' : 'false',
                'meta_pixel_advanced_matching' => $config->isEnabled('meta_pixel_advanced_matching', true) ? 'true' : 'false',
                'meta_capi_enabled' => $config->isEnabled('meta_capi_enabled') ? 'true' : 'false',
                'meta_capi_has_token' => $rawToken !== '',
                'meta_capi_token_preview' => $this->maskSecret($rawToken),
                'meta_capi_test_event_code' => $config->get('meta_capi_test_event_code'),
                'meta_capi_dispatch_mode' => $config->getCapiDispatchMode(),
                'meta_capi_graph_version' => $config->get('meta_capi_graph_version', 'v21.0'),
                'ga4_enabled' => $config->isEnabled('ga4_enabled') ? 'true' : 'false',
                'ga4_measurement_id' => $config->get('ga4_measurement_id'),
                'ga4_has_api_secret' => $rawGa4Secret !== '',
                'ga4_api_secret_preview' => $this->maskSecret($rawGa4Secret),
                'gtm_enabled' => $config->isEnabled('gtm_enabled') ? 'true' : 'false',
                'gtm_container_id' => $config->get('gtm_container_id'),
                'tracking_exclude_admins' => $config->isEnabled('tracking_exclude_admins', true) ? 'true' : 'false',
                'cookie_consent_enabled' => $config->isEnabled('cookie_consent_enabled') ? 'true' : 'false',
                'cookie_consent_title' => $config->get('cookie_consent_title', 'Cookie & Analytics Preferences'),
                'cookie_consent_message' => $config->get(
                    'cookie_consent_message',
                    'We use privacy-conscious analytics to measure site performance and improve engineering inquiries.'
                ),
                'cookie_consent_privacy_url' => $config->get('cookie_consent_privacy_url'),
            ],
            'customScripts' => $scripts,
            'canEditScripts' => $canEditScripts,
            'logs' => TrackingEventLog::latest()->limit(50)->get(),
            'stats' => $stats,
        ]);
    }

    public function updateProviders(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'meta_pixel_enabled' => 'required|in:true,false',
            'meta_pixel_id' => ['nullable', 'string', 'max:25', 'regex:/^(\d{5,25})?$/'],
            'meta_pixel_track_spa_pageview' => 'required|in:true,false',
            'meta_pixel_advanced_matching' => 'required|in:true,false',
            'meta_capi_enabled' => 'required|in:true,false',
            'meta_capi_access_token' => 'nullable|string|max:1000',
            'clear_meta_capi_token' => 'nullable|boolean',
            'meta_capi_test_event_code' => 'nullable|string|max:100',
            'meta_capi_dispatch_mode' => 'required|in:after_response,queue,sync',
            'meta_capi_graph_version' => ['required', 'string', 'regex:/^v\d+\.\d+$/'],
            'ga4_enabled' => 'required|in:true,false',
            'ga4_measurement_id' => ['nullable', 'string', 'max:32', 'regex:/^(G-[A-Z0-9]{4,20})?$/i'],
            'ga4_api_secret' => 'nullable|string|max:500',
            'clear_ga4_api_secret' => 'nullable|boolean',
            'gtm_enabled' => 'required|in:true,false',
            'gtm_container_id' => ['nullable', 'string', 'max:32', 'regex:/^(GTM-[A-Z0-9]{4,20})?$/i'],
            'tracking_exclude_admins' => 'required|in:true,false',
            'cookie_consent_enabled' => 'required|in:true,false',
            'cookie_consent_title' => 'nullable|string|max:120',
            'cookie_consent_message' => 'nullable|string|max:500',
            'cookie_consent_privacy_url' => 'nullable|string|max:500',
        ]);

        $standardKeys = [
            'meta_pixel_enabled',
            'meta_pixel_id',
            'meta_pixel_track_spa_pageview',
            'meta_pixel_advanced_matching',
            'meta_capi_enabled',
            'meta_capi_test_event_code',
            'meta_capi_dispatch_mode',
            'meta_capi_graph_version',
            'ga4_enabled',
            'ga4_measurement_id',
            'gtm_enabled',
            'gtm_container_id',
            'tracking_exclude_admins',
            'cookie_consent_enabled',
            'cookie_consent_title',
            'cookie_consent_message',
            'cookie_consent_privacy_url',
        ];

        foreach ($standardKeys as $key) {
            $val = trim((string) ($validated[$key] ?? ''));
            if (in_array($key, ['ga4_measurement_id', 'gtm_container_id'], true)) {
                $val = strtoupper($val);
            }
            SiteSetting::updateOrCreate(
                ['key' => $key],
                ['value' => $val, 'group' => 'tracking']
            );
        }

        if (! empty($validated['clear_meta_capi_token'])) {
            SiteSetting::updateOrCreate(
                ['key' => 'meta_capi_access_token'],
                ['value' => '', 'group' => 'tracking']
            );
        } elseif (! empty($validated['meta_capi_access_token']) && trim($validated['meta_capi_access_token']) !== '') {
            SiteSetting::updateOrCreate(
                ['key' => 'meta_capi_access_token'],
                ['value' => trim($validated['meta_capi_access_token']), 'group' => 'tracking']
            );
        }

        if (! empty($validated['clear_ga4_api_secret'])) {
            SiteSetting::updateOrCreate(
                ['key' => 'ga4_api_secret'],
                ['value' => '', 'group' => 'tracking']
            );
        } elseif (! empty($validated['ga4_api_secret']) && trim($validated['ga4_api_secret']) !== '') {
            SiteSetting::updateOrCreate(
                ['key' => 'ga4_api_secret'],
                ['value' => trim($validated['ga4_api_secret']), 'group' => 'tracking']
            );
        }

        return back()->with('success', 'Tracking & analytics settings saved.');
    }

    public function updateCustomScripts(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'scripts' => 'present|array|max:30',
            'scripts.*.id' => 'required|string|max:80',
            'scripts.*.name' => 'required|string|max:120',
            'scripts.*.placement' => 'required|in:head,body_start,body_end',
            'scripts.*.enabled' => 'required|boolean',
            'scripts.*.notes' => 'nullable|string|max:300',
            'scripts.*.code' => 'nullable|string|max:25000',
        ]);

        $normalized = array_map(static fn (array $item) => [
            'id' => trim($item['id']) ?: 'script-' . Str::random(8),
            'name' => trim($item['name']),
            'placement' => $item['placement'],
            'enabled' => (bool) $item['enabled'],
            'notes' => trim((string) ($item['notes'] ?? '')),
            'code' => (string) ($item['code'] ?? ''),
        ], $validated['scripts']);

        SiteSetting::updateOrCreate(
            ['key' => 'custom_tracking_scripts'],
            [
                'value' => json_encode($normalized, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                'group' => 'tracking',
            ]
        );

        return back()->with('success', 'Custom tracking scripts updated.');
    }

    public function sendTestEvent(
        Request $request,
        MetaCapiService $metaCapi,
        Ga4MeasurementProtocolService $ga4Mp,
    ): RedirectResponse {
        $validated = $request->validate([
            'provider' => 'required|in:meta_capi,ga4_mp,both',
            'test_event_code' => 'nullable|string|max:100',
        ]);

        $eventId = 'test-' . Str::uuid();
        $payload = [
            'meta_event_name' => 'Lead',
            'ga4_event_name' => 'generate_lead',
            'event_id' => $eventId,
            'event_time' => time(),
            'event_source_url' => url('/'),
            'email' => $request->user()?->email ?? 'diagnostic@devcenterpoint.com',
            'name' => $request->user()?->name ?? 'Studio Diagnostic',
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'method' => 'admin_diagnostic_test',
            'custom_data' => [
                'content_name' => 'Diagnostic Test Event',
                'content_category' => 'System Test',
            ],
        ];

        $messages = [];

        if (in_array($validated['provider'], ['meta_capi', 'both'], true)) {
            $log = $metaCapi->sendEvent(
                $payload,
                true,
                $validated['test_event_code'] ?? null
            );
            $messages[] = $log && $log->status === 'success'
                ? 'Meta CAPI test event accepted (HTTP ' . $log->http_status . ')'
                : 'Meta CAPI test event failed: ' . ($log?->error_message ?? 'Unknown error');
        }

        if (in_array($validated['provider'], ['ga4_mp', 'both'], true)) {
            $log = $ga4Mp->sendEvent($payload, true);
            $messages[] = $log && $log->status === 'success'
                ? 'GA4 MP debug check succeeded (HTTP ' . $log->http_status . ')'
                : 'GA4 MP debug check failed: ' . ($log?->error_message ?? 'Unknown error');
        }

        return back()->with('success', implode(' | ', $messages));
    }

    public function clearLogs(): RedirectResponse
    {
        TrackingEventLog::truncate();

        return back()->with('success', 'Server tracking event logs cleared.');
    }

    private function maskSecret(string $secret): string
    {
        if ($secret === '') {
            return '';
        }

        $len = strlen($secret);
        if ($len <= 8) {
            return str_repeat('•', $len);
        }

        return '••••••••••••' . substr($secret, -4);
    }
}
