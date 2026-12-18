<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CompanyProfileTest extends TestCase
{
    use RefreshDatabase;
    public function test_company_profile_page_renders_with_expected_props(): void
    {
        $response = $this->get('/company-profile');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Public/CompanyProfile')
            ->has('capabilities')
            ->has('projects')
            ->has('team')
            ->has('siteSettings')
        );
    }

    public function test_sitemap_includes_company_profile(): void
    {
        $response = $this->get('/sitemap.xml');

        $response->assertOk();
        $response->assertSee('/company-profile', false);
    }
}
