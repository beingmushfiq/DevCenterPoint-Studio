<?php

namespace App\Http\Controllers;

use App\Jobs\SendServerTrackingEventJob;
use App\Mail\NewsletterWelcomeMail;
use App\Models\NewsletterSubscriber;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class NewsletterController extends Controller
{
    /**
     * Subscribe an email address to the newsletter.
     */
    public function subscribe(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => 'required|email|max:150',
            'tracking_event_id' => 'nullable|string|max:100',
            'event_source_url' => 'nullable|string|max:1000',
            'fbp' => 'nullable|string|max:255',
            'fbc' => 'nullable|string|max:255',
            'ga_client_id' => 'nullable|string|max:100',
        ]);

        $email = strtolower(trim($validated['email']));

        $subscriber = NewsletterSubscriber::where('email', $email)->first();

        if ($subscriber) {
            $wasUnsubscribed = $subscriber->status === 'unsubscribed';
            if ($wasUnsubscribed) {
                $subscriber->update([
                    'status' => 'subscribed',
                    'unsubscribed_at' => null,
                ]);
                $this->dispatchNewsletterTracking($request, $validated, $subscriber->email);
            }

            return response()->json([
                'success' => true,
                'id' => $subscriber->id,
                'email' => $subscriber->email,
                'message' => 'Subscription active',
            ]);
        }

        $subscriber = NewsletterSubscriber::create([
            'email' => $email,
            'status' => 'subscribed',
            'unsubscribe_token' => Str::random(32),
            'ip_address' => $request->ip(),
        ]);

        try {
            Mail::to($subscriber->email)->send(new NewsletterWelcomeMail($subscriber));
        } catch (\Throwable $mailErr) {
            Log::warning('Welcome newsletter email skipped or failed: ' . $mailErr->getMessage());
        }

        $this->dispatchNewsletterTracking($request, $validated, $subscriber->email);

        return response()->json([
            'success' => true,
            'id' => $subscriber->id,
            'email' => $subscriber->email,
        ], 201);
    }

    /**
     * One-click unsubscribe from newsletter.
     */
    public function unsubscribe(string $token): Response
    {
        $subscriber = NewsletterSubscriber::where('unsubscribe_token', $token)->first();

        if ($subscriber) {
            $subscriber->update([
                'status' => 'unsubscribed',
                'unsubscribed_at' => now(),
            ]);
        }

        return Inertia::render('Public/UnsubscribeSuccess', [
            'email' => $subscriber ? $subscriber->email : null,
            'success' => (bool) $subscriber,
        ]);
    }

    /**
     * @param  array<string, mixed>  $validated
     */
    private function dispatchNewsletterTracking(Request $request, array $validated, string $email): void
    {
        try {
            $eventId = ! empty($validated['tracking_event_id'])
                ? (string) $validated['tracking_event_id']
                : (string) Str::uuid();

            SendServerTrackingEventJob::dispatchAccordingToConfig([
                'meta_event_name' => 'Subscribe',
                'ga4_event_name' => 'sign_up',
                'event_id' => $eventId,
                'event_time' => time(),
                'event_source_url' => $validated['event_source_url'] ?? $request->headers->get('referer') ?? url('/'),
                'email' => $email,
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
                'fbp' => $validated['fbp'] ?? $request->cookie('_fbp'),
                'fbc' => $validated['fbc'] ?? $request->cookie('_fbc'),
                'ga_client_id' => $validated['ga_client_id'] ?? $request->cookie('_ga'),
                'method' => 'newsletter',
                'custom_data' => [
                    'content_name' => 'Engineering Dispatch Newsletter',
                    'content_category' => 'Newsletter',
                ],
            ]);
        } catch (\Throwable $trackErr) {
            Log::warning('Newsletter server tracking dispatch skipped or failed: ' . $trackErr->getMessage());
        }
    }
}
