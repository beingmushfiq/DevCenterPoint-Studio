<?php

namespace Tests\Feature;

use App\Models\Post;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SeoAeoGeoTest extends TestCase
{
    use RefreshDatabase;

    public function test_llms_txt_excludes_future_posts_and_fabricated_claims(): void
    {
        Post::create([
            'slug' => 'published-guide',
            'title' => 'Published Business Automation Guide',
            'excerpt' => 'How to replace manual spreadsheets.',
            'body' => 'Full guide content.',
            'is_published' => true,
            'published_at' => now()->subDay(),
        ]);

        Post::create([
            'slug' => 'scheduled-future-guide',
            'title' => 'Future Scheduled Draft',
            'excerpt' => 'Should not appear yet.',
            'body' => 'Future content.',
            'is_published' => true,
            'published_at' => now()->addDays(5),
        ]);

        foreach (['/llms.txt', '/llms-full.txt'] as $endpoint) {
            $response = $this->get($endpoint);
            $response->assertOk();
            $this->assertStringStartsWith('text/plain', (string) $response->headers->get('Content-Type'));
            $response->assertSee('/company-profile', false);
            $response->assertSee('/feed.xml', false);
            $response->assertSee('Published Business Automation Guide', false);
            $response->assertDontSee('Future Scheduled Draft', false);

            // Enforce Brand Guidelines truthfulness — zero fabricated KPIs or unverified badges.
            foreach (['99.98%', '<50ms', 'CLS < 0.05', 'WCAG 2.1 AA', 'Kubernetes', 'chatgpt-instruction'] as $forbidden) {
                $response->assertDontSee($forbidden, false);
            }
        }
    }

    public function test_rss_feed_returns_valid_xml_with_only_published_past_posts(): void
    {
        Post::create([
            'slug' => 'live-article',
            'title' => 'Live Article',
            'excerpt' => 'Plain-English summary.',
            'body' => 'Body.',
            'is_published' => true,
            'published_at' => now()->subHour(),
        ]);

        Post::create([
            'slug' => 'future-article',
            'title' => 'Future Article',
            'excerpt' => 'Hidden.',
            'body' => 'Body.',
            'is_published' => true,
            'published_at' => now()->addWeek(),
        ]);

        $response = $this->get('/feed.xml');
        $response->assertOk();
        $this->assertStringStartsWith('application/rss+xml', (string) $response->headers->get('Content-Type'));
        $response->assertSee('<rss version="2.0"', false);
        $response->assertSee('Live Article', false);
        $response->assertDontSee('Future Article', false);

        $xml = simplexml_load_string($response->getContent());
        $this->assertNotFalse($xml);
    }

    public function test_sitemap_sets_cache_header_and_includes_company_profile(): void
    {
        $response = $this->get('/sitemap.xml');
        $response->assertOk();
        $this->assertStringContainsString('max-age=3600', (string) $response->headers->get('Cache-Control'));
        $response->assertSee('/company-profile', false);
    }

    public function test_x_robots_tag_protects_private_routes_and_leaves_public_indexable(): void
    {
        $this->get('/super-admin/login')->assertHeader('X-Robots-Tag', 'noindex, nofollow');
        $this->get('/admin/dashboard')->assertHeader('X-Robots-Tag', 'noindex, nofollow');

        $home = $this->get('/');
        $home->assertOk();
        $this->assertNull($home->headers->get('X-Robots-Tag'));
        $home->assertSee('/feed.xml', false);
        $home->assertSee('/llms.txt', false);
        $home->assertSee('/sitemap.xml', false);
    }

    public function test_robots_txt_repeats_private_disallows_for_every_allowed_ai_bot(): void
    {
        $content = file_get_contents(public_path('robots.txt'));
        $this->assertNotFalse($content);

        // Split on User-agent blocks
        $blocks = preg_split('/(?=^User-agent:)/m', $content) ?: [];
        $checkedGroups = 0;

        foreach ($blocks as $block) {
            if (! preg_match('/^User-agent:\s*(\S+)/m', $block, $match)) {
                continue;
            }
            $agent = $match[1];
            if (in_array($agent, ['CCBot', 'Bytespider'], true)) {
                $this->assertStringContainsString('Disallow: /', $block);
                continue;
            }
            $checkedGroups++;
            $this->assertStringContainsString('Disallow: /admin/', $block, "Missing /admin/ disallow for {$agent}");
            $this->assertStringContainsString('Disallow: /dashboard', $block, "Missing /dashboard disallow for {$agent}");
            $this->assertStringContainsString('Disallow: /profile', $block, "Missing /profile disallow for {$agent}");
            $this->assertStringContainsString('Disallow: /inquiry', $block, "Missing /inquiry disallow for {$agent}");
        }

        $this->assertGreaterThanOrEqual(12, $checkedGroups);
    }
}
