<?php

namespace App\Services\Tracking;

use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class TrackingConfig
{
    /**
     * Canonical keys owned exclusively by the Tracking & Analytics subsystem.
     */
    public const TRACKING_KEYS = [
        'meta_pixel_enabled',
        'meta_pixel_id',
        'meta_pixel_track_spa_pageview',
        'meta_pixel_advanced_matching',
        'meta_capi_enabled',
        'meta_capi_access_token',
        'meta_capi_test_event_code',
        'meta_capi_dispatch_mode',
        'meta_capi_graph_version',
        'ga4_enabled',
        'ga4_measurement_id',
        'ga4_api_secret',
        'gtm_enabled',
        'gtm_container_id',
        'tracking_exclude_admins',
        'cookie_consent_enabled',
        'cookie_consent_title',
        'cookie_consent_message',
        'cookie_consent_privacy_url',
        'custom_tracking_scripts',
        'custom_head_scripts',
        'custom_body_scripts',
    ];

    /**
     * Keys containing secrets or raw privileged scripts that must never enter public props.
     */
    public const PRIVATE_KEYS = [
        'meta_capi_access_token',
        'meta_capi_test_event_code',
        'ga4_api_secret',
        'custom_tracking_scripts',
        'custom_head_scripts',
        'custom_body_scripts',
    ];

    /** @var array<string, string>|null */
    private ?array $cached = null;

    /**
     * Load all tracking settings safely.
     *
     * @return array<string, string>
     */
    public function all(): array
    {
        if ($this->cached !== null) {
            return $this->cached;
        }

        try {
            $rows = SiteSetting::whereIn('key', self::TRACKING_KEYS)
                ->pluck('value', 'key')
                ->all();

            $this->cached = array_map(
                static fn ($v) => is_null($v) ? '' : (string) $v,
                $rows
            );
        } catch (\Throwable $e) {
            Log::warning('TrackingConfig lookup failed: ' . $e->getMessage());
            $this->cached = [];
        }

        return $this->cached;
    }

    public function get(string $key, string $default = ''): string
    {
        $all = $this->all();
        $val = $all[$key] ?? '';

        return $val !== '' ? $val : $default;
    }

    public function isEnabled(string $key, bool $default = false): bool
    {
        $raw = $this->all()[$key] ?? null;
        if ($raw === null || $raw === '') {
            return $default;
        }

        return $raw === 'true' || $raw === '1';
    }

    /**
     * Determine whether client-side tracking scripts should render on this HTTP request.
     */
    public function shouldTrackRequest(Request $request): bool
    {
        if ($request->is(
            'admin',
            'admin/*',
            'super-admin',
            'super-admin/*',
            'dashboard',
            'profile',
            'profile/*',
            'login',
            'register',
            'forgot-password',
            'forgot-password/*',
            'reset-password',
            'reset-password/*',
            'verify-email',
            'verify-email/*',
            'confirm-password',
            'logout'
        )) {
            return false;
        }

        if ($this->isEnabled('tracking_exclude_admins', true)) {
            $user = $request->user();
            if ($user && in_array($user->role, ['admin', 'superadmin'], true)) {
                return false;
            }
        }

        return true;
    }

    /**
     * Non-secret public config safe to expose to the browser runtime.
     *
     * @return array<string, mixed>
     */
    public function getPublicConfig(): array
    {
        return [
            'meta_pixel_enabled' => $this->isEnabled('meta_pixel_enabled'),
            'meta_pixel_id' => $this->sanitizedPixelId(),
            'meta_pixel_track_spa_pageview' => $this->isEnabled('meta_pixel_track_spa_pageview', true),
            'meta_pixel_advanced_matching' => $this->isEnabled('meta_pixel_advanced_matching', true),
            'ga4_enabled' => $this->isEnabled('ga4_enabled'),
            'ga4_measurement_id' => $this->sanitizedGa4Id(),
            'gtm_enabled' => $this->isEnabled('gtm_enabled'),
            'gtm_container_id' => $this->sanitizedGtmId(),
            'cookie_consent_enabled' => $this->isEnabled('cookie_consent_enabled'),
            'cookie_consent_title' => $this->get('cookie_consent_title', 'Cookie & Analytics Preferences'),
            'cookie_consent_message' => $this->get(
                'cookie_consent_message',
                'We use privacy-conscious analytics to measure site performance and improve engineering inquiries.'
            ),
            'cookie_consent_privacy_url' => $this->get('cookie_consent_privacy_url', ''),
        ];
    }

    public function sanitizedPixelId(): string
    {
        $id = trim($this->get('meta_pixel_id'));

        return preg_match('/^\d{5,25}$/', $id) ? $id : '';
    }

    public function sanitizedGa4Id(): string
    {
        $id = strtoupper(trim($this->get('ga4_measurement_id')));

        return preg_match('/^G-[A-Z0-9]{4,20}$/', $id) ? $id : '';
    }

    public function sanitizedGtmId(): string
    {
        $id = strtoupper(trim($this->get('gtm_container_id')));

        return preg_match('/^GTM-[A-Z0-9]{4,20}$/', $id) ? $id : '';
    }

    /**
     * Decode structured custom tracking scripts (falling back to legacy fields if not yet migrated).
     *
     * @return array<int, array{id: string, name: string, placement: string, enabled: bool, notes: string, code: string}>
     */
    public function getCustomScripts(): array
    {
        $raw = $this->all()['custom_tracking_scripts'] ?? '';
        if ($raw !== '') {
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                $normalized = [];
                foreach ($decoded as $item) {
                    if (! is_array($item)) {
                        continue;
                    }
                    $placement = in_array($item['placement'] ?? '', ['head', 'body_start', 'body_end'], true)
                        ? $item['placement']
                        : 'head';

                    $normalized[] = [
                        'id' => (string) ($item['id'] ?? ''),
                        'name' => (string) ($item['name'] ?? 'Custom Script'),
                        'placement' => $placement,
                        'enabled' => (bool) ($item['enabled'] ?? false),
                        'notes' => (string) ($item['notes'] ?? ''),
                        'code' => (string) ($item['code'] ?? ''),
                    ];
                }

                return $normalized;
            }
        }

        // Legacy fallback if table existed prior to migration
        $legacy = [];
        $head = trim($this->all()['custom_head_scripts'] ?? '');
        $body = trim($this->all()['custom_body_scripts'] ?? '');

        if ($head !== '') {
            $legacy[] = [
                'id' => 'legacy-head',
                'name' => 'Legacy Head Script',
                'placement' => 'head',
                'enabled' => true,
                'notes' => 'Legacy custom_head_scripts setting',
                'code' => $head,
            ];
        }
        if ($body !== '') {
            $legacy[] = [
                'id' => 'legacy-body',
                'name' => 'Legacy Body End Script',
                'placement' => 'body_end',
                'enabled' => true,
                'notes' => 'Legacy custom_body_scripts setting',
                'code' => $body,
            ];
        }

        return $legacy;
    }

    /**
     * @return array<int, array{id: string, name: string, placement: string, enabled: bool, notes: string, code: string}>
     */
    public function getEnabledCustomScripts(string $placement): array
    {
        return array_values(array_filter(
            $this->getCustomScripts(),
            static fn (array $script): bool => $script['enabled']
                && $script['placement'] === $placement
                && trim($script['code']) !== ''
        ));
    }

    public function getCapiDispatchMode(): string
    {
        $mode = $this->get('meta_capi_dispatch_mode', 'after_response');

        return in_array($mode, ['after_response', 'queue', 'sync'], true) ? $mode : 'after_response';
    }
}
