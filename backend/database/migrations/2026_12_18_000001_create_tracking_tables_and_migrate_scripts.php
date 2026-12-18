<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tracking_event_logs', function (Blueprint $table) {
            $table->id();
            $table->string('provider', 32)->index(); // meta_capi | ga4_mp
            $table->string('event_name', 100);
            $table->string('event_id', 100)->nullable()->index();
            $table->string('status', 24)->default('success'); // success | failed | skipped
            $table->unsignedSmallInteger('http_status')->nullable();
            $table->boolean('is_test')->default(false);
            $table->json('payload_summary')->nullable();
            $table->text('response_body')->nullable();
            $table->text('error_message')->nullable();
            $table->timestamps();
        });

        // Migrate any existing custom_head_scripts / custom_body_scripts into structured custom_tracking_scripts JSON
        if (Schema::hasTable('site_settings')) {
            $legacyHead = DB::table('site_settings')->where('key', 'custom_head_scripts')->value('value');
            $legacyBody = DB::table('site_settings')->where('key', 'custom_body_scripts')->value('value');

            $scripts = [];

            if (is_string($legacyHead) && trim($legacyHead) !== '') {
                $scripts[] = [
                    'id' => 'legacy-head-' . Str::random(6),
                    'name' => 'Legacy Head Script',
                    'placement' => 'head',
                    'enabled' => true,
                    'notes' => 'Migrated from Site Settings custom_head_scripts.',
                    'code' => $legacyHead,
                ];
            }

            if (is_string($legacyBody) && trim($legacyBody) !== '') {
                $scripts[] = [
                    'id' => 'legacy-body-' . Str::random(6),
                    'name' => 'Legacy Body End Script',
                    'placement' => 'body_end',
                    'enabled' => true,
                    'notes' => 'Migrated from Site Settings custom_body_scripts.',
                    'code' => $legacyBody,
                ];
            }

            if (! empty($scripts)) {
                $existing = DB::table('site_settings')->where('key', 'custom_tracking_scripts')->first();
                if (! $existing) {
                    DB::table('site_settings')->insert([
                        'key' => 'custom_tracking_scripts',
                        'value' => json_encode($scripts, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                        'group' => 'tracking',
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tracking_event_logs');
    }
};
