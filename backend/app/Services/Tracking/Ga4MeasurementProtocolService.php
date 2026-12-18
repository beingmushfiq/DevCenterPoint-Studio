<?php

namespace App\Services\Tracking;

use App\Models\TrackingEventLog;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class Ga4MeasurementProtocolService
{
    public function __construct(private readonly TrackingConfig $config)
    {
    }

    /**
     * Send an event via GA4 Measurement Protocol (when GA4 + API Secret are configured).
     *
     * @param  array<string, mixed>  $eventData
     */
    public function sendEvent(array $eventData, bool $isTest = false): ?TrackingEventLog
    {
        $measurementId = $this->config->sanitizedGa4Id();
        $apiSecret = trim($this->config->get('ga4_api_secret'));

        if (! $isTest && (! $this->config->isEnabled('ga4_enabled') || $measurementId === '' || $apiSecret === '')) {
            return null;
        }

        if ($measurementId === '' || $apiSecret === '') {
            return TrackingEventLog::create([
                'provider' => 'ga4_mp',
                'event_name' => (string) ($eventData['ga4_event_name'] ?? 'test_event'),
                'event_id' => $eventData['event_id'] ?? null,
                'status' => 'failed',
                'is_test' => true,
                'error_message' => 'GA4 Measurement ID or Measurement Protocol API Secret is missing.',
            ]);
        }

        $eventName = (string) ($eventData['ga4_event_name'] ?? 'generate_lead');
        $eventId = isset($eventData['event_id']) && $eventData['event_id'] !== ''
            ? (string) $eventData['event_id']
            : null;

        $clientId = $this->resolveClientId($eventData['ga_client_id'] ?? null);

        $params = array_filter([
            'engagement_time_msec' => 100,
            'event_id' => $eventId,
            'page_location' => $eventData['event_source_url'] ?? config('app.url'),
            'method' => $eventData['method'] ?? null,
            'project_type' => $eventData['custom_data']['content_name'] ?? null,
        ], static fn ($v) => $v !== null && $v !== '');

        $payload = [
            'client_id' => $clientId,
            'events' => [
                [
                    'name' => $eventName,
                    'params' => $params,
                ],
            ],
        ];

        $endpoint = $isTest
            ? 'https://www.google-analytics.com/debug/mp/collect'
            : 'https://www.google-analytics.com/mp/collect';

        $summary = [
            'measurement_id' => $measurementId,
            'client_id' => $clientId,
            'event_name' => $eventName,
            'debug_endpoint' => $isTest,
        ];

        try {
            $response = Http::acceptJson()
                ->timeout(3)
                ->post($endpoint . '?' . http_build_query([
                    'measurement_id' => $measurementId,
                    'api_secret' => $apiSecret,
                ]), $payload);

            $status = $response->successful() ? 'success' : 'failed';

            return TrackingEventLog::create([
                'provider' => 'ga4_mp',
                'event_name' => $eventName,
                'event_id' => $eventId,
                'status' => $status,
                'http_status' => $response->status(),
                'is_test' => $isTest,
                'payload_summary' => $summary,
                'response_body' => mb_substr($response->body(), 0, 2000),
                'error_message' => $response->successful() ? null : 'GA4 Measurement Protocol returned HTTP ' . $response->status(),
            ]);
        } catch (\Throwable $e) {
            Log::warning('GA4 Measurement Protocol request failed: ' . $e->getMessage());

            return TrackingEventLog::create([
                'provider' => 'ga4_mp',
                'event_name' => $eventName,
                'event_id' => $eventId,
                'status' => 'failed',
                'is_test' => $isTest,
                'payload_summary' => $summary,
                'error_message' => mb_substr($e->getMessage(), 0, 1000),
            ]);
        }
    }

    private function resolveClientId(mixed $raw): string
    {
        if (is_string($raw) && trim($raw) !== '') {
            $trimmed = trim($raw);
            // Strip standard GA4 cookie prefix (e.g. GA1.1.1234567890.1700000000)
            if (preg_match('/^GA\d+\.\d+\.(.+)$/', $trimmed, $m)) {
                return $m[1];
            }

            return mb_substr($trimmed, 0, 100);
        }

        return (string) Str::uuid();
    }
}
