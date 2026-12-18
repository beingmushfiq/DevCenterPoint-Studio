<?php

namespace App\Http\Controllers;

use App\Jobs\SendServerTrackingEventJob;
use App\Mail\InquiryConfirmationMail;
use App\Mail\NewInquiryAdminNotification;
use App\Models\Inquiry;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class InquiryController extends Controller
{
    /**
     * Store a newly created project inquiry.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|max:150',
            'company' => 'nullable|string|max:100',
            'project_types' => 'required|array',
            'budget_range' => 'nullable|string|max:50',
            'timeline' => 'required|string|max:50',
            'details' => 'required|string|max:5000',
            'selected_tech' => 'nullable|array',
            'tracking_event_id' => 'nullable|string|max:100',
            'event_source_url' => 'nullable|string|max:1000',
            'fbp' => 'nullable|string|max:255',
            'fbc' => 'nullable|string|max:255',
            'ga_client_id' => 'nullable|string|max:100',
        ]);

        $randomSuffix = strtoupper(Str::random(8));
        $referenceNumber = 'DCP-' . date('Y') . '-' . $randomSuffix;

        $inquiry = Inquiry::create([
            'reference_number' => $referenceNumber,
            'name' => trim($validated['name']),
            'email' => strtolower(trim($validated['email'])),
            'company' => isset($validated['company']) ? trim($validated['company']) : null,
            'project_types' => $validated['project_types'],
            'budget_range' => $validated['budget_range'] ?? 'Flexible',
            'timeline' => $validated['timeline'],
            'details' => trim($validated['details']),
            'status' => 'new',
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        // Send transactional notifications (gracefully caught if mail driver is not configured)
        try {
            $adminEmail = SiteSetting::where('key', 'contact_email')->value('value') ?: config('mail.from.address');
            if ($adminEmail) {
                Mail::to($adminEmail)->send(new NewInquiryAdminNotification($inquiry));
            }
            Mail::to($inquiry->email)->send(new InquiryConfirmationMail($inquiry));
        } catch (\Throwable $mailErr) {
            Log::warning('Inquiry notification email skipped or failed: ' . $mailErr->getMessage());
        }

        // Dispatch server-side tracking (Meta CAPI Lead + GA4 MP generate_lead)
        try {
            $eventId = ! empty($validated['tracking_event_id'])
                ? $validated['tracking_event_id']
                : (string) Str::uuid();

            SendServerTrackingEventJob::dispatchAccordingToConfig([
                'meta_event_name' => 'Lead',
                'ga4_event_name' => 'generate_lead',
                'event_id' => $eventId,
                'event_time' => time(),
                'event_source_url' => $validated['event_source_url'] ?? $request->headers->get('referer') ?? url('/'),
                'email' => $inquiry->email,
                'name' => $inquiry->name,
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
                'fbp' => $validated['fbp'] ?? $request->cookie('_fbp'),
                'fbc' => $validated['fbc'] ?? $request->cookie('_fbc'),
                'ga_client_id' => $validated['ga_client_id'] ?? $request->cookie('_ga'),
                'method' => 'project_inquiry_builder',
                'custom_data' => [
                    'content_name' => implode(', ', $validated['project_types']),
                    'content_category' => 'Project Inquiry',
                    'budget_range' => $inquiry->budget_range,
                    'reference_number' => $inquiry->reference_number,
                ],
            ]);
        } catch (\Throwable $trackErr) {
            Log::warning('Inquiry server tracking dispatch skipped or failed: ' . $trackErr->getMessage());
        }

        return response()->json([
            'success' => true,
            'id' => $inquiry->id,
            'reference_number' => $inquiry->reference_number,
        ], 201);
    }
}
