<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Commerce\Models\Collection;
use App\Modules\Commerce\Models\Product;
use App\Modules\CommercialEngines\Models\Auction;
use App\Modules\Passport\Models\ProductPassport;
use Database\Seeders\RbacSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SeoAndSitemapTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RbacSeeder::class);
    }

    public function test_public_storefront_pages_emit_server_rendered_meta_canonical_og_and_json_ld(): void
    {
        $collection = Collection::create([
            'name' => 'Every 45 Obsidian',
            'slug' => 'every-45-obsidian',
            'type' => 'every_45',
            'status' => 'active',
        ]);

        $product = Product::create([
            'collection_id' => $collection->id,
            'sku' => 'LTJ-OBS-777',
            'name' => 'Obsidian Silk Trench',
            'slug' => 'obsidian-silk-trench',
            'tier' => 'prestige',
            'base_price' => 980.00,
            'is_customizable' => true,
            'is_exchangeable' => true,
            'stock_qty' => 8,
            'status' => 'active',
        ]);

        ProductPassport::create([
            'product_id' => $product->id,
            'qr_code' => 'LTJ-PASS-OBS-777',
            'rfid_uid' => 'RFID-OBS-777',
            'nfc_token' => 'NFC-OBS-777',
            'origin_country' => 'Italy',
            'is_authentic' => true,
        ]);

        Auction::create([
            'product_id' => $product->id,
            'title' => 'Archival Obsidian Trench Lot 01',
            'starting_bid' => 1100.00,
            'current_bid' => 1250.00,
            'starts_at' => now()->subHour(),
            'ends_at' => now()->addDays(3),
            'status' => 'active',
        ]);

        $homeResponse = $this->get('/')->assertOk();
        $homeHtml = $homeResponse->getContent();
        $this->assertStringContainsString('<meta data-inertia="description" name="description"', $homeHtml);
        $this->assertStringContainsString('<link data-inertia="canonical" rel="canonical"', $homeHtml);
        $this->assertStringContainsString('<meta data-inertia="og:title" property="og:title"', $homeHtml);
        $this->assertStringContainsString('<meta data-inertia="robots" name="robots" content="index, follow">', $homeHtml);

        $homeSchemas = $this->extractJsonLd($homeHtml);
        $homeTypes = array_column($homeSchemas, '@type');
        $this->assertContains('Organization', $homeTypes);
        $this->assertContains('WebSite', $homeTypes);

        $shopHtml = $this->get('/shop?tier=prestige')->assertOk()->getContent();
        $this->assertStringContainsString('/shop?tier=prestige', $shopHtml);
        $shopSchemas = $this->extractJsonLd($shopHtml);
        $this->assertSame('ItemList', $shopSchemas[0]['@type'] ?? null);
        $this->assertSame('Obsidian Silk Trench', $shopSchemas[0]['itemListElement'][0]['item']['name'] ?? null);
        $this->assertSame('980.00', $shopSchemas[0]['itemListElement'][0]['item']['offers']['price'] ?? null);

        $auctionHtml = $this->get('/auctions')->assertOk()->getContent();
        $auctionSchemas = $this->extractJsonLd($auctionHtml);
        $this->assertSame('ItemList', $auctionSchemas[0]['@type'] ?? null);
        $this->assertSame('Archival Obsidian Trench Lot 01', $auctionSchemas[0]['itemListElement'][0]['item']['name'] ?? null);

        $passportHtml = $this->get('/passport/LTJ-PASS-OBS-777')->assertOk()->getContent();
        $this->assertStringContainsString('Authenticity Passport LTJ-PASS-OBS-777', $passportHtml);
        $this->assertStringContainsString('content="product"', $passportHtml);
        $passportSchemas = $this->extractJsonLd($passportHtml);
        $this->assertSame('Product', $passportSchemas[0]['@type'] ?? null);
        $this->assertSame('LTJ-PASS-OBS-777', $passportSchemas[0]['identifier'] ?? null);
        $this->assertSame('Italy', $passportSchemas[0]['countryOfOrigin'] ?? null);
    }

    public function test_auth_and_transactional_routes_emit_noindex_robots_meta(): void
    {
        foreach (['/login', '/cart'] as $uri) {
            $html = $this->get($uri)->assertOk()->getContent();
            $this->assertStringContainsString('<meta data-inertia="robots" name="robots" content="noindex, nofollow">', $html);
        }

        $customer = User::factory()->create(['role' => 'customer', 'status' => 'active']);
        $customer->assignRole('customer');

        $dashboardHtml = $this->actingAs($customer)->get('/dashboard')->assertOk()->getContent();
        $this->assertStringContainsString('<meta data-inertia="robots" name="robots" content="noindex, nofollow">', $dashboardHtml);
    }

    public function test_sitemap_xml_and_robots_txt_expose_indexable_routes_only(): void
    {
        $collection = Collection::create([
            'name' => 'Every 45 Noir',
            'slug' => 'every-45-noir',
            'type' => 'every_45',
            'status' => 'active',
        ]);

        $product = Product::create([
            'collection_id' => $collection->id,
            'sku' => 'LTJ-NOIR-009',
            'name' => 'Noir Jacquard Blazer',
            'slug' => 'noir-jacquard-blazer',
            'tier' => 'fast',
            'base_price' => 310.00,
            'is_customizable' => false,
            'is_exchangeable' => true,
            'stock_qty' => 12,
            'status' => 'active',
        ]);

        ProductPassport::create([
            'product_id' => $product->id,
            'qr_code' => 'LTJ-PASS-NOIR-009',
            'rfid_uid' => 'RFID-NOIR-009',
            'nfc_token' => 'NFC-NOIR-009',
            'origin_country' => 'Italy',
            'is_authentic' => true,
        ]);

        $response = $this->get('/sitemap.xml')->assertOk();
        $this->assertStringContainsString('application/xml', (string) $response->headers->get('Content-Type'));

        $xml = simplexml_load_string((string) $response->getContent());
        $this->assertNotFalse($xml);

        $locs = [];
        foreach ($xml->url as $urlNode) {
            $locs[] = (string) $urlNode->loc;
        }

        $joined = implode("\n", $locs);
        $this->assertStringContainsString('/shop', $joined);
        $this->assertStringContainsString('/auctions', $joined);
        $this->assertStringContainsString('/passport/LTJ-PASS-NOIR-009', $joined);
        $this->assertStringNotContainsString('/cart', $joined);
        $this->assertStringNotContainsString('/dashboard', $joined);
        $this->assertStringNotContainsString('/admin', $joined);

        $robotsPath = public_path('robots.txt');
        $this->assertFileExists($robotsPath);
        $robots = (string) file_get_contents($robotsPath);
        $this->assertStringContainsString('Disallow: /admin', $robots);
        $this->assertStringContainsString('Sitemap: /sitemap.xml', $robots);
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function extractJsonLd(string $html): array
    {
        preg_match_all('/<script type="application\/ld\+json">(.*?)<\/script>/s', $html, $matches);
        $decoded = [];

        foreach ($matches[1] ?? [] as $rawJson) {
            $item = json_decode($rawJson, true);
            if (is_array($item)) {
                $decoded[] = $item;
            }
        }

        return $decoded;
    }
}
