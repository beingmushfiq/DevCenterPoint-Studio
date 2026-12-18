<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ProvidesPublicCmsPayload;
use Inertia\Inertia;
use Inertia\Response;

class CompanyProfileController extends Controller
{
    use ProvidesPublicCmsPayload;

    /**
     * Render the ATS-friendly, print/PDF-ready Company Profile & Capability Statement.
     */
    public function show(): Response
    {
        return Inertia::render('Public/CompanyProfile', $this->cmsPayload());
    }
}
