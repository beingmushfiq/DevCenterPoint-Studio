<?php

namespace Tests\Feature;

use App\Models\SiteSetting;
use App\Models\TrackingEventLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class ServerTrackingDispatchTest extends TestCase
{
    use RefreshDatabase;

    private function seedTrackingProviders(): void
    {
        $settings = [
            'meta_pixel_enabled' => 'true',
            'meta_pixel_id' => '112233445566',
            'meta_capi_enabled' => 'true',
            'meta_capi_access_token' => 'test_meta_access_token',
            'meta_capi_dispatch_mode' => 'sync',
            'meta_capi_graph_version' => 'v21.0',
            'ga4_enabled' => 'true',
            'ga4_measurement_id' => 'G-TRACK9999',
            'ga4_api_secret' => 'test_ga4_secret',
        ];

        foreach ($settings as $key => $value) {
            SiteSetting::updateOrCreate(
                ['key' => $key],
                ['value' => $value, 'group' => 'tracking']
            );
        }
    }

    public function test_inquiry_submission_dispatches_deduplicated_meta_capi_and_ga4_mp_events(): void
    {
        $this->seedTrackingProviders();

        Http::fake([
            'https://graph.facebook.com/*' => Http::response(['events_received' => 1], 200),
            'https://www.google-analytics.com/*' => Http::response('', 204),
        ]);

        $response = $this->postJson('/inquiry', [
            'name' => 'Jane Doe',
            'email' => 'Jane@Example.com',
            'company' => 'Acme Inc',
            'project_types' => ['ERP Systems'],
            'budget_range' => '$25k - $50k',
            'timeline' => '1-3 months',
            'details' => 'Building custom inventory platform.',
            'tracking_event_id' => 'evt-shared-uuid-1234',
            'event_source_url' => 'https://devcenterpoint.com/#contact',
            'fbp' => 'fb.1.1700000000.123456',
            'fbc' => 'fb.1.1700000000.abcdef',
            'ga_client_id' => 'GA1.1.998877.1700000000',
        ]);

        $response->assertStatus(201);

        Http::assertSent(function ($request) {
            if (! str_contains($request->url(), 'graph.facebook.com/v21.0/112233445566/events')) {
                return false;
            }
            $data = $request['data'][0] ?? [];
            $userData = $data['user_data'] ?? [];

            return ($data['event_name'] ?? '') === 'Lead'
                && ($data['event_id'] ?? '') === 'evt-shared-uuid-1234'
                && ($userData['em'][0] ?? '') === hash('sha256', 'jane@example.com')
                && ($userData['fn'][0] ?? '') === hash('sha256', 'jane')
                && ($userData['ln'][0] ?? '') === hash('sha256', 'doe')
                && ($userData['fbp'] ?? '') === 'fb.1.1700000000.123456'
                && ($userData['fbc'] ?? '') === 'fb.1.1700000000.abcdef';
        });

        Http::assertSent(function ($request) {
            if (! str_contains($request->url(), 'google-analytics.com/mp/collect')) {
                return false;
            }

            return ($request['client_id'] ?? '') === '998877.1700000000'
                && ($request['events'][0]['name'] ?? '') === 'generate_lead'
                && ($request['events'][0]['params']['event_id'] ?? '') === 'evt-shared-uuid-1234';
        });

        $this->assertDatabaseHas('tracking_event_logs', [
            'provider' => 'meta_capi',
            'event_name' => 'Lead',
            'event_id' => 'evt-shared-uuid-1234',
            'status' => 'success',
        ]);

        $this->assertDatabaseHas('tracking_event_logs', [
            'provider' => 'ga4_mp',
            'event_name' => 'generate_lead',
            'event_id' => 'evt-shared-uuid-1234',
            'status' => 'success',
        ]);
    }

    public function test_newsletter_subscription_dispatches_subscribe_and_sign_up_events(): void
    {
        $this->seedTrackingProviders();

        Http::fake([
            'https://graph.facebook.com/*' => Http::response(['events_received' => 1], 200),
            'https://www.google-analytics.com/*' => Http::response('', 204),
        ]);

        $this->postJson('/newsletter/subscribe', [
            'email' => 'subscriber@example.com',
            'tracking_event_id' => 'evt-sub-999',
        ])->assertStatus(201);

        $this->assertDatabaseHas('tracking_event_logs', [
            'provider' => 'meta_capi',
            'event_name' => 'Subscribe',
            'event_id' => 'evt-sub-999',
            'status' => 'success',
        ]);

        $this->assertDatabaseHas('tracking_event_logs', [
            'provider' => 'ga4_mp',
            'event_name' => 'sign_up',
            'event_id' => 'evt-sub-999',
            'status' => 'success',
        ]);
    }

    public function test_admin_can_trigger_diagnostic_test_event(): void
    {
        $this->seedTrackingProviders();
        $admin = User::factory()->create(['role' => 'admin']);

        Http::fake([
            'https://graph.facebook.com/*' => Http::response(['events_received' => 1], 200),
            'https://www.google-analytics.com/debug/mp/collect*' => Http::response(['validationMessages' => []], 200),
        ]);

        $this->actingAs($admin)
            ->post('/admin/tracking/test-event', [
                'provider' => 'both',
                'test_event_code' => 'TEST12345',
            ])
            ->assertRedirect();

        $this->assertSame(2, TrackingEventLog::where('is_test', true)->where('status', 'success')->count());
    }
}
