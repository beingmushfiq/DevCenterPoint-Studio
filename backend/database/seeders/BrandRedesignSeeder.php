<?php

namespace Database\Seeders;

use App\Models\PageSection;
use App\Models\SiteSetting;
use Illuminate\Database\Seeder;

class BrandRedesignSeeder extends Seeder
{
    /**
     * Refresh superseded historical defaults to match DevCenterPoint_Brand_Kit
     * and plain-English messaging without overwriting intentional admin edits.
     */
    public function run(): void
    {
        $settingUpdates = [
            'hero_badge_text' => [
                'old' => ['SOFTWARE STUDIO • WEB SYSTEMS & ERP'],
                'new' => 'Dhaka, Bangladesh · Serving Global Teams',
                'group' => 'hero',
            ],
            'hero_headline_line1' => [
                'old' => ['Custom software & ERP systems'],
                'new' => 'We turn inefficient business',
                'group' => 'hero',
            ],
            'hero_headline_line2_gradient' => [
                'old' => ['engineered for real business operations.'],
                'new' => 'processes into software.',
                'group' => 'hero',
            ],
            'hero_thesis_statement' => [
                'old' => [
                    'We replace fragile spreadsheets, manual WhatsApp orders, and disconnected paper workflows with robust web systems tailored to your operations. Built with Laravel, React, and PostgreSQL, delivered with 100% full source code ownership.',
                ],
                'new' => 'We design and build clear, reliable web systems that replace messy spreadsheets and manual handoffs—tailored to your operations and delivered with 100% ownership.',
                'group' => 'hero',
            ],
            'hero_cta_primary_text' => [
                'old' => ['Estimate Project Scope'],
                'new' => 'Start a Project',
                'group' => 'hero',
            ],
            'hero_cta_secondary_text' => [
                'old' => ['Explore Selected Work'],
                'new' => 'Explore Our Work',
                'group' => 'hero',
            ],
            'hero_video_caption' => [
                'old' => ['Studio Engineering Reel // Architecture in Motion'],
                'new' => 'How DevCenterPoint builds practical business software',
                'group' => 'hero',
            ],
            'contact_email' => [
                'old' => ['contact@devcenterpoint.com'],
                'new' => 'hello@devcenterpoint.com',
                'group' => 'general',
            ],
            'whatsapp_number' => [
                'old' => ['+8801988383323', '8801988383323'],
                'new' => '+880 1614-430525',
                'group' => 'general',
            ],
            'footer_tagline' => [
                'old' => ['Designed with intent. Engineered with purpose.'],
                'new' => 'We turn inefficient business processes into software.',
                'group' => 'footer',
            ],
        ];

        foreach ($settingUpdates as $key => $cfg) {
            $current = SiteSetting::where('key', $key)->value('value');
            if ($current === null || $current === '' || in_array($current, $cfg['old'], true)) {
                SiteSetting::updateOrCreate(
                    ['key' => $key],
                    ['value' => $cfg['new'], 'group' => $cfg['group']]
                );
            }
        }

        // Refresh outdated section headings only if they still hold old numbered jargon.
        $sectionChecks = [
            [
                'section_key' => 'positioning',
                'block_key' => 'content',
                'match_substring' => '01 — Problem & Approach',
                'content' => [
                    'badge' => 'Why Custom Software',
                    'headlinePrefix' => 'When spreadsheets and rigid apps',
                    'headlineHighlight' => 'hold your team back.',
                    'description' => 'Most growing businesses outgrow shared spreadsheets and one-size-fits-all subscriptions. We build clear, practical software around your real workflow—and hand over complete ownership.',
                ],
            ],
            [
                'section_key' => 'process',
                'block_key' => 'header',
                'match_substring' => 'Lifecycle',
                'content' => [
                    'badge' => 'How We Work',
                    'headline' => 'Four Clear Steps From Idea to Launch',
                    'description' => 'No confusing jargon or black-box surprises. You know what is happening at every stage of the project.',
                ],
            ],
            [
                'section_key' => 'faq',
                'block_key' => 'header',
                'match_substring' => '08 —',
                'content' => [
                    'badge' => 'Common Questions',
                    'headline' => 'Frequently Asked Questions',
                    'description' => 'Straightforward answers on how we work, project ownership, timelines, and ongoing support.',
                ],
            ],
            [
                'section_key' => 'inquiry',
                'block_key' => 'header',
                'match_substring' => 'Scope Estimator',
                'content' => [
                    'badge' => 'Start a Conversation',
                    'headline' => 'Tell us what you want to simplify or build.',
                    'description' => 'Share a short overview in plain English—no technical specification required. We reply directly with clear next steps.',
                ],
            ],
        ];

        foreach ($sectionChecks as $check) {
            $existing = PageSection::where('section_key', $check['section_key'])
                ->where('block_key', $check['block_key'])
                ->first();

            if (! $existing || str_contains((string) $existing->content, $check['match_substring'])) {
                PageSection::updateOrCreate(
                    ['section_key' => $check['section_key'], 'block_key' => $check['block_key']],
                    ['content' => json_encode($check['content']), 'is_visible' => true]
                );
            }
        }
    }
}
