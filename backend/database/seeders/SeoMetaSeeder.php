<?php

namespace Database\Seeders;

use App\Models\SiteSetting;
use Illuminate\Database\Seeder;

class SeoMetaSeeder extends Seeder
{
    /**
     * Align default SEO, Open Graph, canonical, and social profile settings
     * with DevCenterPoint_Brand_Kit without overwriting custom admin edits.
     *
     * Idempotent: only rewrites keys that are absent, empty, or still equal to
     * a known superseded default.
     */
    public function run(): void
    {
        $updates = [
            'seo_meta_title' => [
                'group' => 'seo',
                'old' => [
                    'DevCenterPoint — Digital Products, Software & Intelligent Systems',
                    'Custom Software Development Company in Bangladesh — DevCenterPoint',
                ],
                'new' => 'DevCenterPoint — Business Automation, Custom Software & Intelligent Systems',
            ],
            'seo_meta_description' => [
                'group' => 'seo',
                'old' => [
                    'DevCenterPoint designs and engineers mission-critical software products, scalable SaaS platforms, intelligent AI systems, and cloud infrastructure engineered for zero technical debt and real-world impact.',
                    'DevCenterPoint is a custom software development studio in Dhaka, Bangladesh. We build SaaS platforms, web applications, ERP systems and AI-powered software for startups and enterprises worldwide.',
                    'Elite software engineering consultancy founded by Mushfiq specializing in scalable web systems, AI pipelines, and resilient cloud architectures.',
                    'Custom software development studio in Dhaka, Bangladesh. DevCenterPoint builds SaaS platforms, web apps, ERP systems and AI products for global teams.',
                ],
                // 153 chars, within the recommended 120-160 character snippet window.
                'new' => 'We turn inefficient business processes into software. Dhaka-based studio building business automation, custom web systems & AI tools for teams worldwide.',
            ],
            'seo_canonical_url' => [
                'group' => 'seo',
                'old' => [
                    'https://www.devcenterpoint.com',
                    'http://devcenterpoint.com',
                    'https://devcenterpoint.com/',
                ],
                'new' => 'https://devcenterpoint.com',
            ],
            'seo_og_image' => [
                'group' => 'seo',
                'old' => ['/og-image.svg'],
                'new' => '/og-image.png',
            ],
            'social_linkedin' => [
                'group' => 'social',
                'old' => ['https://www.linkedin.com/company/devcenterpoint'],
                'new' => 'https://linkedin.com/company/devcenterpoint',
            ],
            'social_github' => [
                'group' => 'social',
                'old' => ['https://github.com/beingmushfiq'],
                'new' => 'https://github.com/DevCenterPoint',
            ],
        ];

        foreach ($updates as $key => $cfg) {
            $current = SiteSetting::where('key', $key)->value('value');

            if ($current === null || $current === '' || in_array($current, $cfg['old'], true)) {
                SiteSetting::updateOrCreate(
                    ['key' => $key],
                    ['value' => $cfg['new'], 'group' => $cfg['group']]
                );
            }
        }
    }
}
