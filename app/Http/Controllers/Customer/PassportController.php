<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Modules\Passport\Models\ProductPassport;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PassportController extends Controller
{
    public function show(Request $request, string $qrCode): Response
    {
        $passport = ProductPassport::with([
            'product:id,sku,name,slug,tier,description,thumbnail_path,gallery,image_url',
            'order:id,order_number,humanity_contribution_id',
            'designer:id,name,membership_tier',
        ])->where('qr_code', $qrCode)->firstOrFail();

        $productName = $passport->product?->name ?? 'Authenticated Garment';
        $originCountry = $passport->origin_country ?: 'Italy';

        $request->attributes->set('ltj_seo_override', [
            'title' => "{$productName} · Authenticity Passport {$passport->qr_code} · La Toya Jackson",
            'description' => "Verified NFC/RFID provenance passport ({$passport->qr_code}) for {$productName} crafted in {$originCountry}.",
            'ogType' => 'product',
            'jsonLd' => [
                [
                    '@context' => 'https://schema.org',
                    '@type' => 'Product',
                    'name' => $productName,
                    'sku' => $passport->product?->sku,
                    'identifier' => $passport->qr_code,
                    'description' => $passport->product?->description ?: "Verified LTJ garment provenance passport {$passport->qr_code}.",
                    'countryOfOrigin' => $originCountry,
                    'brand' => [
                        '@type' => 'Brand',
                        'name' => 'La Toya Jackson',
                    ],
                ],
            ],
        ]);

        return Inertia::render('Passport', [
            'passport' => $passport,
        ]);
    }
}
