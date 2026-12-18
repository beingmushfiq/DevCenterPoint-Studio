<?php

namespace App\Http\Controllers;

use App\Models\Post;
use App\Models\SiteSetting;
use Illuminate\Http\Response;

class FeedController extends Controller
{
    /**
     * Serve an RSS 2.0 feed of published blog articles for readers,
     * aggregators, and answer-engine discovery.
     */
    public function index(): Response
    {
        $settings = SiteSetting::pluck('value', 'key');
        $configured = trim((string) ($settings['seo_canonical_url'] ?? ''));
        $siteUrl = rtrim($configured !== '' ? $configured : 'https://devcenterpoint.com', '/');
        $siteName = $settings['site_name'] ?? 'DevCenterPoint';

        $posts = Post::where('is_published', true)
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now())
            ->orderByDesc('published_at')
            ->limit(25)
            ->get();

        $lastBuildDate = ($posts->first()?->updated_at ?? now())->toRssString();

        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n";
        $xml .= '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">'."\n";
        $xml .= "  <channel>\n";
        $xml .= '    <title>'.$this->esc("{$siteName} — Articles & Practical Guides")."</title>\n";
        $xml .= '    <link>'.$this->esc("{$siteUrl}/blog")."</link>\n";
        $xml .= '    <description>'.$this->esc('Plain-English guides on business automation, custom software, and lessons from systems built by DevCenterPoint.')."</description>\n";
        $xml .= "    <language>en</language>\n";
        $xml .= '    <lastBuildDate>'.$this->esc($lastBuildDate)."</lastBuildDate>\n";
        $xml .= '    <atom:link href="'.$this->esc("{$siteUrl}/feed.xml").'" rel="self" type="application/rss+xml" />'."\n";

        foreach ($posts as $post) {
            $link = "{$siteUrl}/blog/{$post->slug}";
            $pubDate = $post->published_at?->toRssString() ?? $lastBuildDate;
            $description = trim((string) ($post->excerpt ?: $post->meta_description ?: ''));

            $xml .= "    <item>\n";
            $xml .= '      <title>'.$this->esc((string) $post->title)."</title>\n";
            $xml .= '      <link>'.$this->esc($link)."</link>\n";
            $xml .= '      <guid isPermaLink="true">'.$this->esc($link)."</guid>\n";
            $xml .= '      <pubDate>'.$this->esc($pubDate)."</pubDate>\n";
            $xml .= '      <description>'.$this->esc($description)."</description>\n";
            if (! empty($post->category)) {
                $xml .= '      <category>'.$this->esc((string) $post->category)."</category>\n";
            }
            if (! empty($post->author_name)) {
                $xml .= '      <author>'.$this->esc((string) $post->author_name)."</author>\n";
            }
            $xml .= "    </item>\n";
        }

        $xml .= "  </channel>\n";
        $xml .= "</rss>\n";

        return response($xml, 200)
            ->header('Content-Type', 'application/rss+xml; charset=UTF-8')
            ->header('Cache-Control', 'public, max-age=3600');
    }

    protected function esc(string $value): string
    {
        return htmlspecialchars($value, ENT_XML1 | ENT_QUOTES, 'UTF-8');
    }
}
