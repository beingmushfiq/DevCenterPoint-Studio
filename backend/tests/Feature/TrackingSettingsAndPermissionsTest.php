<?php

namespace Tests\Feature;

use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TrackingSettingsAndPermissionsTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_access_admin_tracking_page(): void
    {
        $response = $this->get('/admin/tracking');
        $response->assertRedirect('/super-admin/login');
    }

    public function test_admin_can_save_provider_ids_but_cannot_edit_custom_scripts(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->get('/admin/tracking')
            ->assertStatus(200);

        $this->actingAs($admin)
            ->post('/admin/tracking/providers', [
                'meta_pixel_enabled' => 'true',
                'meta_pixel_id' => '123456789012345',
                'meta_pixel_track_spa_pageview' => 'true',
                'meta_pixel_advanced_matching' => 'true',
                'meta_capi_enabled' => 'true',
                'meta_capi_access_token' => 'secret_meta_token_12345',
                'meta_capi_test_event_code' => 'TEST999',
                'meta_capi_dispatch_mode' => 'after_response',
                'meta_capi_graph_version' => 'v21.0',
                'ga4_enabled' => 'true',
                'ga4_measurement_id' => 'G-TEST12345',
                'ga4_api_secret' => 'secret_ga4_98765',
                'gtm_enabled' => 'true',
                'gtm_container_id' => 'GTM-ABC1234',
                'tracking_exclude_admins' => 'true',
                'cookie_consent_enabled' => 'true',
                'cookie_consent_title' => 'Cookie Preferences',
                'cookie_consent_message' => 'Accept analytics?',
                'cookie_consent_privacy_url' => '/privacy',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('site_settings', [
            'key' => 'meta_pixel_id',
            'value' => '123456789012345',
        ]);
        $this->assertDatabaseHas('site_settings', [
            'key' => 'ga4_measurement_id',
            'value' => 'G-TEST12345',
        ]);

        // Regular admin must receive 403 for raw custom scripts
        $this->actingAs($admin)
            ->post('/admin/tracking/custom-scripts', [
                'scripts' => [
                    [
                        'id' => 's1',
                        'name' => 'Clarity',
                        'placement' => 'head',
                        'enabled' => true,
                        'notes' => '',
                        'code' => '<script>console.log("clarity")</script>',
                    ],
                ],
            ])
            ->assertStatus(403);
    }

    public function test_superadmin_can_manage_custom_scripts_and_secrets_never_leak_to_public(): void
    {
        $superadmin = User::factory()->create(['role' => 'superadmin']);

        $this->actingAs($superadmin)
            ->post('/admin/tracking/providers', [
                'meta_pixel_enabled' => 'true',
                'meta_pixel_id' => '987654321098',
                'meta_pixel_track_spa_pageview' => 'true',
                'meta_pixel_advanced_matching' => 'true',
                'meta_capi_enabled' => 'true',
                'meta_capi_access_token' => 'SUPER_SECRET_CAPI_TOKEN',
                'meta_capi_test_event_code' => 'TEST_SECRET_CODE',
                'meta_capi_dispatch_mode' => 'after_response',
                'meta_capi_graph_version' => 'v21.0',
                'ga4_enabled' => 'true',
                'ga4_measurement_id' => 'G-XYZ98765',
                'ga4_api_secret' => 'SUPER_SECRET_GA4',
                'gtm_enabled' => 'true',
                'gtm_container_id' => 'GTM-XYZ9876',
                'tracking_exclude_admins' => 'true',
                'cookie_consent_enabled' => 'false',
            ])
            ->assertRedirect();

        $this->actingAs($superadmin)
            ->post('/admin/tracking/custom-scripts', [
                'scripts' => [
                    [
                        'id' => 'clarity-1',
                        'name' => 'Microsoft Clarity',
                        'placement' => 'head',
                        'enabled' => true,
                        'notes' => 'Heatmap',
                        'code' => '<script>window.__testCustomHeadScript = true;</script>',
                    ],
                    [
                        'id' => 'disabled-1',
                        'name' => 'Disabled Snippet',
                        'placement' => 'body_end',
                        'enabled' => false,
                        'notes' => '',
                        'code' => '<script>window.__shouldNotRender = true;</script>',
                    ],
                ],
            ])
            ->assertRedirect();

        // Guest public page renders Pixel, GA4, GTM, and enabled custom scripts, WITHOUT secrets
        auth()->logout();
        $publicResponse = $this->get('/');
        $publicResponse->assertStatus(200);
        $publicResponse->assertSee('987654321098', false);
        $publicResponse->assertSee('G-XYZ98765', false);
        $publicResponse->assertSee('GTM-XYZ9876', false);
        $publicResponse->assertSee('window.__testCustomHeadScript = true;', false);
        $publicResponse->assertDontSee('window.__shouldNotRender = true;', false);
        $publicResponse->assertDontSee('SUPER_SECRET_CAPI_TOKEN', false);
        $publicResponse->assertDontSee('SUPER_SECRET_GA4', false);
        $publicResponse->assertDontSee('TEST_SECRET_CODE', false);

        // Admin routes must suppress all tracking scripts
        $adminResponse = $this->actingAs($superadmin)->get('/admin/dashboard');
        $adminResponse->assertStatus(200);
        $adminResponse->assertDontSee('connect.facebook.net/en_US/fbevents.js', false);
        $adminResponse->assertDontSee('window.__testCustomHeadScript = true;', false);
    }

    public function test_admin_setting_controller_cannot_overwrite_tracking_keys(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        SiteSetting::updateOrCreate(
            ['key' => 'custom_tracking_scripts'],
            ['value' => '[{"id":"1","name":"Safe","placement":"head","enabled":true,"notes":"","code":"<script></script>"}]', 'group' => 'tracking']
        );

        $this->actingAs($admin)
            ->post('/admin/settings', [
                'site_name' => 'DevCenterPoint',
                'custom_tracking_scripts' => 'hacked',
                'meta_capi_access_token' => 'hijacked',
            ])
            ->assertRedirect();

        $this->assertDatabaseMissing('site_settings', [
            'key' => 'custom_tracking_scripts',
            'value' => 'hacked',
        ]);
        $this->assertDatabaseMissing('site_settings', [
            'key' => 'meta_capi_access_token',
            'value' => 'hijacked',
        ]);
    }
}
