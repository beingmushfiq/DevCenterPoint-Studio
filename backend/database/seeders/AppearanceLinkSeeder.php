<?php

namespace Database\Seeders;

use App\Models\SiteSetting;
use Illuminate\Database\Seeder;

class AppearanceLinkSeeder extends Seeder
{
    /**
     * Align the header, drawer and footer navigation links with the
     * streamlined public site and the new /company-profile page.
     *
     * Idempotent: updates the navigation keys in place so production databases
     * drop removed anchors (/#architecture, /#tech, /#metrics).
     */
    public function run(): void
    {
        $settings = [
            'header_nav_links' => [
                ['label' => 'Services', 'href' => '/services'],
                ['label' => 'Work', 'href' => '/work'],
                ['label' => 'Company Profile', 'href' => '/company-profile'],
                ['label' => 'Blog', 'href' => '/blog'],
                ['label' => 'Contact', 'href' => '/#contact'],
            ],
            'header_drawer_links' => [
                ['label' => 'Services', 'href' => '/services', 'note' => 'Automation, custom software & AI'],
                ['label' => 'Selected Work', 'href' => '/work', 'note' => 'Delivered business systems'],
                ['label' => 'Company Profile', 'href' => '/company-profile', 'note' => 'Executive overview & PDF'],
                ['label' => 'Blog', 'href' => '/blog', 'note' => 'Practical guides & updates'],
                ['label' => 'How We Work', 'href' => '/#process', 'note' => '4 clear steps to launch'],
                ['label' => 'FAQ', 'href' => '/#faq', 'note' => 'Ownership, timelines & support'],
            ],
            'footer_columns' => [
                [
                    'title' => 'Company',
                    'links' => [
                        ['label' => 'Services', 'href' => '/services'],
                        ['label' => 'Selected Work', 'href' => '/work'],
                        ['label' => 'Company Profile (PDF)', 'href' => '/company-profile'],
                        ['label' => 'Blog', 'href' => '/blog'],
                    ],
                ],
                [
                    'title' => 'Working Together',
                    'links' => [
                        ['label' => 'How We Work', 'href' => '/#process'],
                        ['label' => 'Client Outcomes', 'href' => '/#testimonials'],
                        ['label' => 'Common Questions', 'href' => '/#faq'],
                        ['label' => 'Start a Project', 'href' => '/#contact'],
                    ],
                ],
            ],
        ];

        foreach ($settings as $key => $value) {
            SiteSetting::updateOrCreate(
                ['key' => $key],
                ['value' => json_encode($value), 'group' => 'appearance']
            );
        }
    }
}
