<?php

namespace App\Http\Controllers;

use App\Models\Capability;
use App\Models\Faq;
use App\Models\Post;
use App\Models\Project;
use App\Models\SiteSetting;
use App\Models\SolutionProduct;
use App\Models\TeamMember;
use Illuminate\Http\Response;

class LlmsTxtController extends Controller
{
    /**
     * Serve dynamic /llms.txt for AI search engines and answer engines.
     * Strictly factual: no fabricated KPIs, SLAs, or compliance claims.
     */
    public function index(): Response
    {
        $settings = SiteSetting::pluck('value', 'key');
        $siteUrl = $this->siteUrl($settings);
        $siteName = $settings['site_name'] ?? 'DevCenterPoint';
        $email = $settings['contact_email'] ?? 'hello@devcenterpoint.com';
        $phone = $settings['whatsapp_number'] ?? '+880 1614-430525';
        $linkedin = $settings['social_linkedin'] ?? 'https://linkedin.com/company/devcenterpoint';
        $github = $settings['social_github'] ?? 'https://github.com/DevCenterPoint';
        $bio = $settings['footer_bio'] ?? 'We turn inefficient business processes into software. Business automation, custom software, and intelligent systems built for real business operations—with full source code ownership.';

        $capabilities = Capability::where('is_active', true)->orderBy('display_order')->get();
        $projects = Project::where('is_published', true)->orderBy('display_order')->take(10)->get();
        $solutions = SolutionProduct::where('is_active', true)->orderBy('display_order')->get();
        $posts = Post::where('is_published', true)
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now())
            ->orderByDesc('published_at')
            ->take(8)
            ->get();
        $faqs = Faq::where('is_published', true)->orderBy('display_order')->take(8)->get();

        $md = "# {$siteName}\n\n";
        $md .= "> We turn inefficient business processes into software. {$bio}\n\n";
        $md .= "- Official Website: {$siteUrl}\n";
        $md .= "- Company Profile (ATS / Print PDF): {$siteUrl}/company-profile\n";
        $md .= "- Core Pillars: Business automation · Custom software · Intelligent systems\n";
        $md .= "- Headquarters: Dhaka, Bangladesh (serving clients worldwide, including US, UK, EU, and Asia-Pacific)\n";
        $md .= "- Contact: {$email} | {$phone}\n";
        $md .= "- LinkedIn: {$linkedin}\n";
        $md .= "- GitHub: {$github}\n";
        $md .= "- Project Inquiries: {$siteUrl}/#contact\n\n";

        $md .= "## Core Services\n";
        foreach ($capabilities as $cap) {
            $tagline = $cap->tagline ? " — {$cap->tagline}" : '';
            $summary = $this->cleanLine((string) $cap->description);
            $md .= "- [{$cap->title}]({$siteUrl}/services/{$cap->slug}): {$summary}{$tagline}\n";
        }
        $md .= "\n";

        if ($solutions->count() > 0) {
            $md .= "## Industry Solutions\n";
            foreach ($solutions as $sol) {
                $target = $sol->target_audience ? " (For: {$sol->target_audience})" : '';
                $md .= "- [{$sol->title}]({$siteUrl}/solutions/{$sol->slug}): {$this->cleanLine((string) $sol->tagline)}{$target}\n";
            }
            $md .= "\n";
        }

        if ($projects->count() > 0) {
            $md .= "## Delivered Software & Case Studies\n";
            foreach ($projects as $proj) {
                $summary = $this->cleanLine((string) ($proj->summary ?: $proj->overview ?: $proj->subtitle));
                $category = $proj->category ? " ({$proj->category})" : '';
                $md .= "- [{$proj->title}]({$siteUrl}/work/{$proj->slug}): {$summary}{$category}\n";
            }
            $md .= "\n";
        }

        if ($posts->count() > 0) {
            $md .= "## Articles & Practical Guides\n";
            foreach ($posts as $post) {
                $md .= "- [{$post->title}]({$siteUrl}/blog/{$post->slug}): {$this->cleanLine((string) $post->excerpt)}\n";
            }
            $md .= "\n";
        }

        if ($faqs->count() > 0) {
            $md .= "## Common Questions\n";
            foreach ($faqs as $faq) {
                $md .= "- **{$this->cleanLine((string) $faq->question)}** {$this->cleanLine((string) $faq->answer)}\n";
            }
            $md .= "\n";
        }

        $md .= "## Delivery & Ownership Principles\n";
        $md .= "- 100% client ownership of delivered source code, database schema, and documentation.\n";
        $md .= "- Four-step workflow: Workflow Discovery → Visual Plan & Milestones → Staged Build & Testing → Launch, Training & Handover.\n";
        $md .= "- Local & regional integrations supported where needed (e.g., bKash, Nagad, SSLCommerz, and courier dispatch APIs).\n";
        $md .= "- Non-Disclosure Agreements (NDA) available prior to project scoping.\n\n";

        $md .= "## Discovery Resources\n";
        $md .= "- [Full Company & Technical Context]({$siteUrl}/llms-full.txt)\n";
        $md .= "- [Company Profile & Capability Statement]({$siteUrl}/company-profile)\n";
        $md .= "- [Blog RSS Feed]({$siteUrl}/feed.xml)\n";
        $md .= "- [XML Sitemap]({$siteUrl}/sitemap.xml)\n";

        return response($md, 200)
            ->header('Content-Type', 'text/plain; charset=UTF-8')
            ->header('Cache-Control', 'public, max-age=3600');
    }

    /**
     * Serve dynamic /llms-full.txt with complete factual company, service,
     * case study, leadership, FAQ, and blog context.
     */
    public function full(): Response
    {
        $settings = SiteSetting::pluck('value', 'key');
        $siteUrl = $this->siteUrl($settings);
        $siteName = $settings['site_name'] ?? 'DevCenterPoint';
        $email = $settings['contact_email'] ?? 'hello@devcenterpoint.com';
        $phone = $settings['whatsapp_number'] ?? '+880 1614-430525';
        $linkedin = $settings['social_linkedin'] ?? 'https://linkedin.com/company/devcenterpoint';
        $github = $settings['social_github'] ?? 'https://github.com/DevCenterPoint';

        $capabilities = Capability::where('is_active', true)->orderBy('display_order')->get();
        $projects = Project::where('is_published', true)->orderBy('display_order')->get();
        $solutions = SolutionProduct::where('is_active', true)->orderBy('display_order')->get();
        $team = TeamMember::where('is_active', true)->orderBy('display_order')->get();
        $faqs = Faq::where('is_published', true)->orderBy('display_order')->get();
        $posts = Post::where('is_published', true)
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now())
            ->orderByDesc('published_at')
            ->get();

        $md = "# {$siteName} — Complete Company & Capabilities Context\n\n";
        $md .= "## Overview\n";
        $md .= "DevCenterPoint turns inefficient business processes into software. Headquartered in Dhaka, Bangladesh and working with teams globally (United States, United Kingdom, European Union, Asia-Pacific, and Bangladesh), we build business automation tools, custom web portals, ERP and inventory systems, retail and booking platforms, local payment/courier integrations (including bKash, Nagad, and SSLCommerz), and practical AI workflows.\n\n";
        $md .= "- Website: {$siteUrl}\n";
        $md .= "- Company Profile (ATS / Print PDF): {$siteUrl}/company-profile\n";
        $md .= "- Services: {$siteUrl}/services\n";
        $md .= "- Selected Work: {$siteUrl}/work\n";
        $md .= "- Blog: {$siteUrl}/blog\n";
        $md .= "- RSS Feed: {$siteUrl}/feed.xml\n";
        $md .= "- Contact Form: {$siteUrl}/#contact\n";
        $md .= "- Email: {$email}\n";
        $md .= "- Phone / WhatsApp: {$phone}\n";
        $md .= "- LinkedIn: {$linkedin}\n";
        $md .= "- GitHub: {$github}\n\n";

        $md .= "---\n\n";
        $md .= "## How We Work\n";
        $md .= "1. **Understand Your Workflow**: Review how orders, approvals, inventory, or data move today and identify bottlenecks.\n";
        $md .= "2. **Plan & Preview**: Share clear screens, scope, and milestones before development begins.\n";
        $md .= "3. **Build & Test Together**: Deliver working software in regular stages so teams can review early.\n";
        $md .= "4. **Launch & Handover**: Deploy the system, train staff, and transfer documentation and full source code ownership.\n\n";

        $md .= "---\n\n";
        $md .= "## Services & Capabilities\n";
        foreach ($capabilities as $cap) {
            $md .= "### {$cap->title}\n";
            if ($cap->tagline) {
                $md .= "- Summary: {$this->cleanLine((string) $cap->tagline)}\n";
            }
            if ($cap->description) {
                $md .= "- Description: {$this->cleanLine((string) $cap->description)}\n";
            }
            if (! empty($cap->features) && is_array($cap->features)) {
                $md .= "- Deliverables:\n";
                foreach ($cap->features as $feat) {
                    $md .= "  - {$this->cleanLine((string) $feat)}\n";
                }
            }
            if (! empty($cap->technologies) && is_array($cap->technologies)) {
                $md .= '- Technologies: '.implode(', ', $cap->technologies)."\n";
            }
            $md .= "- URL: {$siteUrl}/services/{$cap->slug}\n\n";
        }

        if ($solutions->count() > 0) {
            $md .= "---\n\n";
            $md .= "## Industry Solutions\n";
            foreach ($solutions as $sol) {
                $md .= "### {$sol->title}\n";
                if ($sol->tagline) {
                    $md .= "- Summary: {$this->cleanLine((string) $sol->tagline)}\n";
                }
                if ($sol->target_audience) {
                    $md .= "- Target Audience: {$this->cleanLine((string) $sol->target_audience)}\n";
                }
                if ($sol->description) {
                    $md .= "- Description: {$this->cleanLine((string) $sol->description)}\n";
                }
                if (! empty($sol->feature_bullets) && is_array($sol->feature_bullets)) {
                    $md .= '- Key Capabilities: '.implode(' | ', $sol->feature_bullets)."\n";
                }
                $md .= "- URL: {$siteUrl}/solutions/{$sol->slug}\n\n";
            }
        }

        if ($projects->count() > 0) {
            $md .= "---\n\n";
            $md .= "## Delivered Projects & Case Studies\n";
            foreach ($projects as $proj) {
                $category = $proj->category ? " ({$proj->category})" : '';
                $md .= "### {$proj->title}{$category}\n";
                $metaParts = array_filter([
                    $proj->industry ? "Industry: {$proj->industry}" : null,
                    $proj->year ? "Year: {$proj->year}" : null,
                ]);
                if (! empty($metaParts)) {
                    $md .= '- '.implode(' | ', $metaParts)."\n";
                }
                if ($proj->summary) {
                    $md .= "- Summary: {$this->cleanLine((string) $proj->summary)}\n";
                }
                if ($proj->problem) {
                    $md .= "- Problem: {$this->cleanLine((string) $proj->problem)}\n";
                }
                if ($proj->solution) {
                    $md .= "- Solution: {$this->cleanLine((string) $proj->solution)}\n";
                }
                if (! empty($proj->stack) && is_array($proj->stack)) {
                    $md .= '- Technologies: '.implode(', ', $proj->stack)."\n";
                }
                if ($proj->live_url) {
                    $md .= "- Live URL: {$proj->live_url}\n";
                }
                $md .= "- Case Study URL: {$siteUrl}/work/{$proj->slug}\n\n";
            }
        }

        if ($team->count() > 0) {
            $md .= "---\n\n";
            $md .= "## Leadership & Team\n";
            foreach ($team as $member) {
                $bio = $member->bio ? " — {$this->cleanLine((string) $member->bio)}" : '';
                $md .= "- **{$member->name}**, {$member->role}{$bio}\n";
            }
            $md .= "\n";
        }

        if ($faqs->count() > 0) {
            $md .= "---\n\n";
            $md .= "## Frequently Asked Questions\n";
            foreach ($faqs as $faq) {
                $md .= "### {$this->cleanLine((string) $faq->question)}\n";
                $md .= "{$this->cleanLine((string) $faq->answer)}\n\n";
            }
        }

        if ($posts->count() > 0) {
            $md .= "---\n\n";
            $md .= "## Published Articles & Guides\n";
            foreach ($posts as $post) {
                $date = $post->published_at?->toDateString();
                $datePrefix = $date ? "[{$date}] " : '';
                $md .= "- {$datePrefix}[{$post->title}]({$siteUrl}/blog/{$post->slug}): {$this->cleanLine((string) $post->excerpt)}\n";
            }
            $md .= "\n";
        }

        $md .= "---\n\n";
        $md .= "## Ownership & Confidentiality\n";
        $md .= "- Clients receive full ownership of the delivered source code, database schema, and documentation upon completion.\n";
        $md .= "- No mandatory per-seat SaaS licensing fees for custom-built systems.\n";
        $md .= "- Mutual Non-Disclosure Agreements (NDA) are available before project discovery.\n";

        return response($md, 200)
            ->header('Content-Type', 'text/plain; charset=UTF-8')
            ->header('Cache-Control', 'public, max-age=3600');
    }

    protected function siteUrl($settings): string
    {
        $configured = trim((string) ($settings['seo_canonical_url'] ?? ''));

        return rtrim($configured !== '' ? $configured : 'https://devcenterpoint.com', '/');
    }

    protected function cleanLine(string $text): string
    {
        return trim((string) preg_replace('/\s+/', ' ', strip_tags($text)));
    }
}
