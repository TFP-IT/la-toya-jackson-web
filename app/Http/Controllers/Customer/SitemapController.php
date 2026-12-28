<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Modules\Commerce\Models\Product;
use App\Modules\Passport\Models\ProductPassport;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;

class SitemapController extends Controller
{
    public function index(Request $request): Response
    {
        $baseUrl = rtrim($request->getSchemeAndHttpHost(), '/');
        $cacheKey = 'ltj.sitemap.xml.'.md5($baseUrl);

        $xml = Cache::remember($cacheKey, now()->addMinutes(15), function () use ($baseUrl): string {
            $staticRoutes = [
                ['loc' => $baseUrl.'/', 'changefreq' => 'daily', 'priority' => '1.0'],
                ['loc' => $baseUrl.'/shop', 'changefreq' => 'daily', 'priority' => '0.9'],
                ['loc' => $baseUrl.'/studio', 'changefreq' => 'weekly', 'priority' => '0.8'],
                ['loc' => $baseUrl.'/creators', 'changefreq' => 'daily', 'priority' => '0.8'],
                ['loc' => $baseUrl.'/auctions', 'changefreq' => 'daily', 'priority' => '0.8'],
                ['loc' => $baseUrl.'/exchange', 'changefreq' => 'daily', 'priority' => '0.8'],
                ['loc' => $baseUrl.'/community', 'changefreq' => 'daily', 'priority' => '0.7'],
                ['loc' => $baseUrl.'/humanity-wall', 'changefreq' => 'weekly', 'priority' => '0.7'],
            ];

            $products = Product::query()
                ->select(['slug', 'updated_at'])
                ->where('status', 'active')
                ->latest('updated_at')
                ->limit(500)
                ->get();

            $passports = ProductPassport::query()
                ->select(['qr_code', 'updated_at'])
                ->whereNotNull('qr_code')
                ->latest('updated_at')
                ->limit(500)
                ->get();

            $lines = [
                '<?xml version="1.0" encoding="UTF-8"?>',
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
            ];

            foreach ($staticRoutes as $entry) {
                $lines[] = '  <url>';
                $lines[] = '    <loc>'.e($entry['loc']).'</loc>';
                $lines[] = '    <changefreq>'.$entry['changefreq'].'</changefreq>';
                $lines[] = '    <priority>'.$entry['priority'].'</priority>';
                $lines[] = '  </url>';
            }

            foreach ($products as $product) {
                $lines[] = '  <url>';
                $lines[] = '    <loc>'.e($baseUrl.'/products/'.urlencode($product->slug)).'</loc>';
                if ($product->updated_at) {
                    $lines[] = '    <lastmod>'.$product->updated_at->toAtomString().'</lastmod>';
                }
                $lines[] = '    <changefreq>weekly</changefreq>';
                $lines[] = '    <priority>0.8</priority>';
                $lines[] = '  </url>';
            }

            foreach ($passports as $passport) {
                $lines[] = '  <url>';
                $lines[] = '    <loc>'.e($baseUrl.'/passport/'.urlencode($passport->qr_code)).'</loc>';
                if ($passport->updated_at) {
                    $lines[] = '    <lastmod>'.$passport->updated_at->toAtomString().'</lastmod>';
                }
                $lines[] = '    <changefreq>monthly</changefreq>';
                $lines[] = '    <priority>0.6</priority>';
                $lines[] = '  </url>';
            }

            $lines[] = '</urlset>';

            return implode("\n", $lines);
        });

        return response($xml, 200, [
            'Content-Type' => 'application/xml; charset=UTF-8',
        ]);
    }
}
