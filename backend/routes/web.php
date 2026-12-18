<?php

use App\Http\Controllers\BlogController;
use App\Http\Controllers\CompanyProfileController;
use App\Http\Controllers\FeedController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\InquiryController;
use App\Http\Controllers\NewsletterController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\SitemapController;
use App\Http\Controllers\WorkController;
use Illuminate\Support\Facades\Route;

// Public Landing Page & CMS Routes
Route::get('/', [HomeController::class, 'index'])->name('home');

// Indexable service pages, one per CMS capability. Previously every offering
// lived behind the `/#capabilities` hash, which crawlers cannot index as a URL.
Route::get('/services', [ServiceController::class, 'index'])->name('services.index');
Route::get('/services/{capability:slug}', [ServiceController::class, 'show'])->name('services.show');

// Case study archive and per-project deep dives.
Route::get('/work', [WorkController::class, 'index'])->name('work.index');
Route::get('/work/{project:slug}', [WorkController::class, 'show'])->name('work.show');

// Engineering blog.
Route::get('/blog', [BlogController::class, 'index'])->name('blog.index');
Route::get('/blog/{post:slug}', [BlogController::class, 'show'])->name('blog.show');

// Programmatic industry solution landing pages (Programmatic SEO & AEO)
Route::get('/solutions/{solution:slug}', [\App\Http\Controllers\SolutionController::class, 'show'])->name('solutions.show');

// ATS-friendly, print/PDF-ready Company Profile & Capability Statement
Route::get('/company-profile', [CompanyProfileController::class, 'show'])->name('company-profile');

// XML sitemap, RSS feed & Dynamic LLM Context Endpoints (SEO, AEO & GEO)
Route::get('/sitemap.xml', [SitemapController::class, 'index'])->name('sitemap');
Route::get('/feed.xml', [FeedController::class, 'index'])->name('feed');
Route::get('/llms.txt', [\App\Http\Controllers\LlmsTxtController::class, 'index'])->name('llms.txt');
Route::get('/llms-full.txt', [\App\Http\Controllers\LlmsTxtController::class, 'full'])->name('llms.full');

// Lead & Inquiry Submission
Route::post('/inquiry', [InquiryController::class, 'store'])
    ->middleware('throttle:10,1')
    ->name('inquiry.store');

// Newsletter Subscription & One-Click Unsubscribe
Route::post('/newsletter/subscribe', [NewsletterController::class, 'subscribe'])
    ->middleware('throttle:15,1')
    ->name('newsletter.subscribe');
Route::get('/newsletter/unsubscribe/{token}', [NewsletterController::class, 'unsubscribe'])
    ->name('newsletter.unsubscribe');

// Dashboard redirect for auth
Route::redirect('/dashboard', '/admin/dashboard')->middleware(['auth'])->name('dashboard');

// Admin Authenticated Dashboard & CMS Routes
Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', [\App\Http\Controllers\Admin\AdminDashboardController::class, 'index'])->name('dashboard');
    
    // Inquiries / Leads CRM
    Route::get('/inquiries', [\App\Http\Controllers\Admin\AdminInquiryController::class, 'index'])->name('inquiries.index');
    Route::post('/inquiries', [\App\Http\Controllers\Admin\AdminInquiryController::class, 'store'])->name('inquiries.store');
    Route::patch('/inquiries/{inquiry}', [\App\Http\Controllers\Admin\AdminInquiryController::class, 'update'])->name('inquiries.update');
    Route::delete('/inquiries/{inquiry}', [\App\Http\Controllers\Admin\AdminInquiryController::class, 'destroy'])->name('inquiries.destroy');
    Route::get('/inquiries/export', [\App\Http\Controllers\Admin\AdminInquiryController::class, 'exportCsv'])->name('inquiries.export');
    
    // Subscribers
    Route::get('/subscribers', [\App\Http\Controllers\Admin\AdminSubscriberController::class, 'index'])->name('subscribers.index');
    Route::delete('/subscribers/{subscriber}', [\App\Http\Controllers\Admin\AdminSubscriberController::class, 'destroy'])->name('subscribers.destroy');
    Route::get('/subscribers/export', [\App\Http\Controllers\Admin\AdminSubscriberController::class, 'exportCsv'])->name('subscribers.export');
    
    // Projects CMS
    Route::get('/projects', [\App\Http\Controllers\Admin\AdminProjectController::class, 'index'])->name('projects.index');
    Route::post('/projects', [\App\Http\Controllers\Admin\AdminProjectController::class, 'store'])->name('projects.store');
    Route::put('/projects/{project}', [\App\Http\Controllers\Admin\AdminProjectController::class, 'update'])->name('projects.update');
    Route::delete('/projects/{project}', [\App\Http\Controllers\Admin\AdminProjectController::class, 'destroy'])->name('projects.destroy');
    
    // Blog Posts CMS
    Route::get('/posts', [\App\Http\Controllers\Admin\AdminPostController::class, 'index'])->name('posts.index');
    Route::post('/posts', [\App\Http\Controllers\Admin\AdminPostController::class, 'store'])->name('posts.store');
    Route::put('/posts/{post}', [\App\Http\Controllers\Admin\AdminPostController::class, 'update'])->name('posts.update');
    Route::delete('/posts/{post}', [\App\Http\Controllers\Admin\AdminPostController::class, 'destroy'])->name('posts.destroy');

    // Capabilities CMS
    Route::get('/capabilities', [\App\Http\Controllers\Admin\AdminCapabilityController::class, 'index'])->name('capabilities.index');
    Route::put('/capabilities/{capability}', [\App\Http\Controllers\Admin\AdminCapabilityController::class, 'update'])->name('capabilities.update');
    
    // Plans & Pricing Packages CMS
    Route::get('/plans', [\App\Http\Controllers\Admin\AdminPlanController::class, 'index'])->name('plans.index');
    Route::post('/plans', [\App\Http\Controllers\Admin\AdminPlanController::class, 'store'])->name('plans.store');
    Route::put('/plans/{plan}', [\App\Http\Controllers\Admin\AdminPlanController::class, 'update'])->name('plans.update');
    Route::delete('/plans/{plan}', [\App\Http\Controllers\Admin\AdminPlanController::class, 'destroy'])->name('plans.destroy');
    Route::patch('/plans/{plan}/publish', [\App\Http\Controllers\Admin\AdminPlanController::class, 'togglePublish'])->name('plans.publish');
    Route::post('/plans/site-pricing', [\App\Http\Controllers\Admin\AdminPlanController::class, 'toggleSitePricing'])->name('plans.site_pricing');

    // FAQs CMS
    Route::get('/faqs', [\App\Http\Controllers\Admin\AdminFaqController::class, 'index'])->name('faqs.index');
    Route::post('/faqs', [\App\Http\Controllers\Admin\AdminFaqController::class, 'store'])->name('faqs.store');
    Route::put('/faqs/{faq}', [\App\Http\Controllers\Admin\AdminFaqController::class, 'update'])->name('faqs.update');
    Route::delete('/faqs/{faq}', [\App\Http\Controllers\Admin\AdminFaqController::class, 'destroy'])->name('faqs.destroy');
    
    // Testimonials CMS (Social Proof)
    Route::get('/testimonials', [\App\Http\Controllers\Admin\AdminTestimonialController::class, 'index'])->name('testimonials.index');
    Route::post('/testimonials', [\App\Http\Controllers\Admin\AdminTestimonialController::class, 'store'])->name('testimonials.store');
    Route::put('/testimonials/{testimonial}', [\App\Http\Controllers\Admin\AdminTestimonialController::class, 'update'])->name('testimonials.update');
    Route::delete('/testimonials/{testimonial}', [\App\Http\Controllers\Admin\AdminTestimonialController::class, 'destroy'])->name('testimonials.destroy');
    
    // Demo Sandbox CMS
    Route::get('/sandbox', [\App\Http\Controllers\Admin\AdminSandboxController::class, 'index'])->name('sandbox.index');
    Route::post('/sandbox', [\App\Http\Controllers\Admin\AdminSandboxController::class, 'store'])->name('sandbox.store');
    Route::put('/sandbox/{sandboxApp}', [\App\Http\Controllers\Admin\AdminSandboxController::class, 'update'])->name('sandbox.update');
    Route::delete('/sandbox/{sandboxApp}', [\App\Http\Controllers\Admin\AdminSandboxController::class, 'destroy'])->name('sandbox.destroy');

    // Solution Studio CMS
    Route::get('/solutions', [\App\Http\Controllers\Admin\AdminSolutionController::class, 'index'])->name('solutions.index');
    Route::post('/solutions', [\App\Http\Controllers\Admin\AdminSolutionController::class, 'store'])->name('solutions.store');
    Route::put('/solutions/{solutionProduct}', [\App\Http\Controllers\Admin\AdminSolutionController::class, 'update'])->name('solutions.update');
    Route::delete('/solutions/{solutionProduct}', [\App\Http\Controllers\Admin\AdminSolutionController::class, 'destroy'])->name('solutions.destroy');
    Route::patch('/solutions/{solutionProduct}/active', [\App\Http\Controllers\Admin\AdminSolutionController::class, 'toggleActive'])->name('solutions.active');
    Route::post('/solutions/site-studio', [\App\Http\Controllers\Admin\AdminSolutionController::class, 'toggleSiteStudio'])->name('solutions.site_studio');

    // Studio Team & Leadership CMS
    Route::get('/team', [\App\Http\Controllers\Admin\AdminTeamController::class, 'index'])->name('team.index');
    Route::post('/team', [\App\Http\Controllers\Admin\AdminTeamController::class, 'store'])->name('team.store');
    Route::put('/team/{teamMember}', [\App\Http\Controllers\Admin\AdminTeamController::class, 'update'])->name('team.update');
    Route::delete('/team/{teamMember}', [\App\Http\Controllers\Admin\AdminTeamController::class, 'destroy'])->name('team.destroy');
    
    // Page Sections & Blocks
    Route::get('/sections', [\App\Http\Controllers\Admin\AdminSectionController::class, 'index'])->name('sections.index');
    Route::post('/sections', [\App\Http\Controllers\Admin\AdminSectionController::class, 'update'])->name('sections.update');
    
    // Site Settings
    Route::get('/settings', [\App\Http\Controllers\Admin\AdminSettingController::class, 'index'])->name('settings.index');
    Route::post('/settings', [\App\Http\Controllers\Admin\AdminSettingController::class, 'update'])->name('settings.update');

    // Tracking & Analytics (Meta Pixel, CAPI, GA4, GTM, Consent & Superadmin Custom Scripts)
    Route::get('/tracking', [\App\Http\Controllers\Admin\AdminTrackingController::class, 'index'])->name('tracking.index');
    Route::post('/tracking/providers', [\App\Http\Controllers\Admin\AdminTrackingController::class, 'updateProviders'])->name('tracking.providers');
    Route::post('/tracking/test-event', [\App\Http\Controllers\Admin\AdminTrackingController::class, 'sendTestEvent'])->name('tracking.test');
    Route::delete('/tracking/logs', [\App\Http\Controllers\Admin\AdminTrackingController::class, 'clearLogs'])->name('tracking.logs.clear');
    Route::middleware('superadmin')->group(function () {
        Route::post('/tracking/custom-scripts', [\App\Http\Controllers\Admin\AdminTrackingController::class, 'updateCustomScripts'])->name('tracking.scripts');
    });

    // Header & Footer Appearance (raw code editing restricted to superadmins)
    Route::get('/appearance', [\App\Http\Controllers\Admin\AdminAppearanceController::class, 'index'])->name('appearance.index');
    Route::post('/appearance', [\App\Http\Controllers\Admin\AdminAppearanceController::class, 'update'])->name('appearance.update');
    Route::middleware('superadmin')->group(function () {
        Route::post('/appearance/override', [\App\Http\Controllers\Admin\AdminAppearanceController::class, 'saveOverride'])->name('appearance.override');
    });

    // Media Upload
    Route::post('/media/upload', [\App\Http\Controllers\Admin\AdminMediaController::class, 'upload'])->name('media.upload');
});

// User Profile Routes (Breeze)
Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
