<?php

namespace App\Services\Tracking;

use App\Models\TrackingEventLog;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class MetaCapiService
{
    public function __construct(private readonly TrackingConfig $config)
    {
    }

    /**
     * Send an event to Meta Conversions API.
     *
     * @param  array<string, mixed>  $eventData
     */
    public function sendEvent(array $eventData, bool $isTest = false, ?string $explicitTestCode = null): ?TrackingEventLog
    {
        if (! $isTest && ! $this->config->isEnabled('meta_capi_enabled')) {
            return null;
        }

        $pixelId = $this->config->sanitizedPixelId();
        $accessToken = trim($this->config->get('meta_capi_access_token'));

        if ($pixelId === '' || $accessToken === '') {
            if ($isTest) {
                return TrackingEventLog::create([
                    'provider' => 'meta_capi',
                    'event_name' => (string) ($eventData['meta_event_name'] ?? 'TestEvent'),
                    'event_id' => $eventData['event_id'] ?? null,
                    'status' => 'failed',
                    'is_test' => true,
                    'error_message' => 'Meta Pixel ID or CAPI Access Token is missing.',
                ]);
            }

            return null;
        }

        $graphVersion = $this->config->get('meta_capi_graph_version', 'v21.0');
        if (! preg_match('/^v\d+\.\d+$/', $graphVersion)) {
            $graphVersion = 'v21.0';
        }

        $eventName = (string) ($eventData['meta_event_name'] ?? 'Lead');
        $eventId = isset($eventData['event_id']) && $eventData['event_id'] !== ''
            ? (string) $eventData['event_id']
            : null;

        $userData = $this->buildUserData($eventData);
        $eventPayload = array_filter([
            'event_name' => $eventName,
            'event_time' => (int) ($eventData['event_time'] ?? time()),
            'event_id' => $eventId,
            'event_source_url' => $eventData['event_source_url'] ?? config('app.url'),
            'action_source' => 'website',
            'user_data' => $userData,
            'custom_data' => ! empty($eventData['custom_data']) && is_array($eventData['custom_data'])
                ? $eventData['custom_data']
                : null,
        ], static fn ($v) => $v !== null);

        $body = [
            'data' => [$eventPayload],
        ];

        $testCode = $explicitTestCode !== null && trim($explicitTestCode) !== ''
            ? trim($explicitTestCode)
            : trim($this->config->get('meta_capi_test_event_code'));

        if ($testCode !== '') {
            $body['test_event_code'] = $testCode;
        }

        $url = "https://graph.facebook.com/{$graphVersion}/{$pixelId}/events";

        $summary = [
            'pixel_id' => $pixelId,
            'graph_version' => $graphVersion,
            'event_name' => $eventName,
            'has_em' => isset($userData['em']),
            'has_fn' => isset($userData['fn']),
            'has_fbp' => isset($userData['fbp']),
            'has_fbc' => isset($userData['fbc']),
            'test_event_code' => $testCode !== '' ? $testCode : null,
            'event_source_url' => $eventPayload['event_source_url'] ?? null,
        ];

        try {
            $response = Http::withToken($accessToken)
                ->acceptJson()
                ->timeout(3)
                ->post($url, $body);

            $status = $response->successful() ? 'success' : 'failed';

            return TrackingEventLog::create([
                'provider' => 'meta_capi',
                'event_name' => $eventName,
                'event_id' => $eventId,
                'status' => $status,
                'http_status' => $response->status(),
                'is_test' => $isTest || $testCode !== '',
                'payload_summary' => $summary,
                'response_body' => mb_substr($response->body(), 0, 2000),
                'error_message' => $response->successful() ? null : 'Meta Graph API returned HTTP ' . $response->status(),
            ]);
        } catch (\Throwable $e) {
            Log::warning('Meta CAPI request failed: ' . $e->getMessage());

            return TrackingEventLog::create([
                'provider' => 'meta_capi',
                'event_name' => $eventName,
                'event_id' => $eventId,
                'status' => 'failed',
                'is_test' => $isTest || $testCode !== '',
                'payload_summary' => $summary,
                'error_message' => mb_substr($e->getMessage(), 0, 1000),
            ]);
        }
    }

    /**
     * Build Meta CAPI user_data with SHA-256 normalized PII fields.
     *
     * @param  array<string, mixed>  $eventData
     * @return array<string, mixed>
     */
    private function buildUserData(array $eventData): array
    {
        $userData = [];

        if (! empty($eventData['email']) && is_string($eventData['email'])) {
            $normalizedEmail = strtolower(trim($eventData['email']));
            if ($normalizedEmail !== '') {
                $userData['em'] = [hash('sha256', $normalizedEmail)];
            }
        }

        if (! empty($eventData['name']) && is_string($eventData['name'])) {
            $parts = preg_split('/\s+/', strtolower(trim($eventData['name']))) ?: [];
            if (! empty($parts[0])) {
                $userData['fn'] = [hash('sha256', $parts[0])];
            }
            if (count($parts) > 1) {
                $last = implode(' ', array_slice($parts, 1));
                if ($last !== '') {
                    $userData['ln'] = [hash('sha256', $last)];
                }
            }
        }

        if (! empty($eventData['phone']) && is_string($eventData['phone'])) {
            $digits = preg_replace('/\D+/', '', $eventData['phone']);
            if ($digits !== '') {
                $userData['ph'] = [hash('sha256', $digits)];
            }
        }

        if (! empty($eventData['ip_address'])) {
            $userData['client_ip_address'] = (string) $eventData['ip_address'];
        }

        if (! empty($eventData['user_agent'])) {
            $userData['client_user_agent'] = (string) $eventData['user_agent'];
        }

        if (! empty($eventData['fbp'])) {
            $userData['fbp'] = (string) $eventData['fbp'];
        }

        if (! empty($eventData['fbc'])) {
            $userData['fbc'] = (string) $eventData['fbc'];
        }

        return $userData;
    }
}
