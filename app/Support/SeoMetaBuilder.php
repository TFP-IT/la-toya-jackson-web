<?php

namespace App\Support;

use Illuminate\Http\Request;

class SeoMetaBuilder
{
    private const NOINDEX_ROUTES = [
        'cart.index',
        'checkout.show',
        'dashboard',
        'profile.edit',
        'login',
        'register',
    ];

    /**
     * Build route-aware technical SEO metadata, OpenGraph tags, and structured JSON-LD.
     *
     * @return array{
     *   title: string,
     *   description: string,
     *   canonical: string,
     *   robots: string,
     *   ogType: string,
     *   jsonLd: array<int, array<string, mixed>>
     * }
     */
    public function forRequest(Request $request): array
    {
        $routeName = $request->route()?->getName() ?? '';
        /** @var array<string, mixed> $override */
        $override = $request->attributes->get('ltj_seo_override', []);

        $defaults = $this->routeDefaults($routeName, $request);
        $merged = array_merge($defaults, $override);

        $jsonLd = $override['jsonLd'] ?? $defaults['jsonLd'];

        return [
            'title' => (string) $merged['title'],
            'description' => (string) $merged['description'],
            'canonical' => (string) ($merged['canonical'] ?? $this->canonicalUrl($request)),
            'robots' => in_array($routeName, self::NOINDEX_ROUTES, true)
                ? 'noindex, nofollow'
                : (string) ($merged['robots'] ?? 'index, follow'),
            'ogType' => (string) ($merged['ogType'] ?? 'website'),
            'jsonLd' => is_array($jsonLd) ? $jsonLd : [],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function routeDefaults(string $routeName, Request $request): array
    {
        $siteUrl = rtrim($request->getSchemeAndHttpHost(), '/');
        $canonical = $this->canonicalUrl($request);

        return match ($routeName) {
            'home' => [
                'title' => 'Collection & Atelier · La Toya Jackson',
                'description' => 'Co-created luxury ready-to-wear capsules released every 45 days, customizable atelier garments, NFC-authenticated Prestige couture, and Buy One, Give One impact.',
                'canonical' => $canonical,
                'ogType' => 'website',
                'jsonLd' => [
                    [
                        '@context' => 'https://schema.org',
                        '@type' => 'Organization',
                        'name' => 'La Toya Jackson',
                        'url' => $siteUrl.'/',
                        'description' => 'Contemporary ready-to-wear fashion house combining 45-day drops, atelier co-design, NFC couture provenance, circular resale, and order-matched humanitarian giving.',
                    ],
                    [
                        '@context' => 'https://schema.org',
                        '@type' => 'WebSite',
                        'name' => 'La Toya Jackson',
                        'url' => $siteUrl.'/',
                    ],
                ],
            ],
            'shop' => [
                'title' => 'Seasonal Catalog · La Toya Jackson',
                'description' => 'Explore limited-run FAST ready-to-wear silhouettes and numbered NFC-authenticated Prestige couture pieces with interactive price offers and circular trade-ins.',
                'canonical' => $canonical,
                'ogType' => 'website',
                'jsonLd' => [],
            ],
            'products.show' => [
                'title' => 'Silhouette Detail · La Toya Jackson',
                'description' => 'Customize size, finish, and monogram engraving on serialized La Toya Jackson garments with Buy One, Give One impact.',
                'canonical' => $canonical,
                'ogType' => 'product',
                'jsonLd' => [],
            ],
            'studio' => [
                'title' => 'Co-Design Atelier · La Toya Jackson',
                'description' => 'Customize colorways, finishes, and approved silhouette details inside the La Toya Jackson Co-Design Atelier for community curation and royalty eligibility.',
                'canonical' => $canonical,
                'ogType' => 'website',
                'jsonLd' => [],
            ],
            'creators.index' => [
                'title' => 'Creator Gallery & Voting · La Toya Jackson',
                'description' => 'Vote on upcoming community couture concepts crafted in the LTJ Co-Design Atelier and track featured seasonal drops.',
                'canonical' => $canonical,
                'ogType' => 'website',
                'jsonLd' => [],
            ],
            'auctions.index' => [
                'title' => 'Archive Auctions · La Toya Jackson',
                'description' => 'Bid on numbered Italian-crafted Prestige editions and one-of-one archival runway garments backed by cryptographic NFC authentication.',
                'canonical' => $canonical,
                'ogType' => 'website',
                'jsonLd' => [],
            ],
            'exchange.index' => [
                'title' => 'LTJ Circular Exchange · La Toya Jackson',
                'description' => 'Buy authenticated resale garments in escrow, propose peer-to-peer product swaps, or initiate LTJ 365 store-credit trade-ins.',
                'canonical' => $canonical,
                'ogType' => 'website',
                'jsonLd' => [],
            ],
            'community.index' => [
                'title' => 'Community & Advisory Polls · La Toya Jackson',
                'description' => 'Join seasonal collection advisory polls, styling discussions, and creator updates across the La Toya Jackson community.',
                'canonical' => $canonical,
                'ogType' => 'website',
                'jsonLd' => [],
            ],
            'humanity.wall' => [
                'title' => 'Humanity Ledger · La Toya Jackson',
                'description' => 'Audited Buy One, Give One ledger tracking regional essential garment allocations per qualifying LTJ order without compromising beneficiary privacy.',
                'canonical' => $canonical,
                'ogType' => 'website',
                'jsonLd' => [],
            ],
            'passport.show' => [
                'title' => 'Digital Authenticity Passport · La Toya Jackson',
                'description' => 'Verify serialized garment provenance, RFID/NFC registration, origin country, designer credit, and linked humanitarian impact contribution.',
                'canonical' => $canonical,
                'ogType' => 'product',
                'jsonLd' => [],
            ],
            default => [
                'title' => 'La Toya Jackson · Atelier & Storefront',
                'description' => 'Manage your La Toya Jackson member account, orders, price offers, exchanges, and sizing measurements.',
                'canonical' => $canonical,
                'ogType' => 'website',
                'jsonLd' => [],
            ],
        };
    }

    private function canonicalUrl(Request $request): string
    {
        $base = $request->url();
        $tier = $request->query('tier');

        if ($request->route()?->getName() === 'shop' && in_array($tier, ['fast', 'prestige'], true)) {
            return $base.'?tier='.$tier;
        }

        return $base;
    }
}
