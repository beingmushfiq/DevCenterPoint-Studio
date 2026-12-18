<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Capability;
use App\Models\Faq;
use App\Models\Milestone;
use App\Models\PageSection;
use App\Models\Plan;
use App\Models\Project;
use App\Models\SandboxApp;
use App\Models\SiteSetting;
use App\Models\SolutionProduct;
use App\Models\TeamMember;
use App\Models\Testimonial;

trait ProvidesPublicCmsPayload
{
    /**
     * Build the CMS payload shared by every public page.
     *
     * The site header, footer, appearance overrides and SEO JSON-LD are all
     * rendered from these collections on every public route, so they are
     * assembled once here instead of being duplicated per controller.
     *
     * @return array<string, mixed>
     */
    protected function cmsPayload(): array
    {
        try {
            $rawSections = PageSection::where('is_visible', true)->get();
            $sections = [];
            foreach ($rawSections as $section) {
                $decoded = json_decode($section->content, true);
                $sections[$section->section_key][$section->block_key] = $decoded !== null ? $decoded : $section->content;
            }

            $settings = SiteSetting::pluck('value', 'key')
                ->except([
                    'meta_capi_access_token',
                    'meta_capi_test_event_code',
                    'ga4_api_secret',
                    'custom_tracking_scripts',
                    'custom_head_scripts',
                    'custom_body_scripts',
                ]);

            $plans = [];
            if (($settings['show_pricing_on_site'] ?? 'false') === 'true') {
                $plans = Plan::where('is_published', true)
                    ->orderBy('display_order')
                    ->get();
            }

            $solutions = [];
            if (($settings['show_solution_studio_on_site'] ?? 'false') === 'true') {
                $solutions = SolutionProduct::where('is_active', true)
                    ->orderBy('display_order')
                    ->get();
            }

            return [
                'capabilities' => Capability::where('is_active', true)->orderBy('display_order')->get(),
                'projects' => Project::where('is_published', true)->orderBy('display_order')->get(),
                'milestones' => Milestone::where('is_active', true)->orderBy('display_order')->get(),
                'faqs' => Faq::where('is_published', true)->orderBy('display_order')->get(),
                'team' => TeamMember::where('is_active', true)->orderBy('display_order')->get(),
                'testimonials' => Testimonial::where('is_published', true)->orderBy('display_order')->get(),
                'sandboxApps' => SandboxApp::where('is_active', true)->orderBy('display_order')->get(),
                'plans' => $plans,
                'solutionProducts' => $solutions,
                'pageSections' => $sections,
                'siteSettings' => $settings,
            ];
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('CMS Payload assembly failed; activating static fallback: ' . $e->getMessage());
            return [
                'capabilities' => [],
                'projects' => [],
                'milestones' => [],
                'faqs' => [],
                'team' => [],
                'testimonials' => [],
                'sandboxApps' => [],
                'plans' => [],
                'solutionProducts' => [],
                'pageSections' => [],
                'siteSettings' => [],
            ];
        }
    }
}
