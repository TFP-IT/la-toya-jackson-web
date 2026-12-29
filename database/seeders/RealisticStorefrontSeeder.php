<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Commerce\Models\Brand;
use App\Modules\Commerce\Models\Category;
use App\Modules\Commerce\Models\Collection;
use App\Modules\Commerce\Models\Color;
use App\Modules\Commerce\Models\Coupon;
use App\Modules\Commerce\Models\Order;
use App\Modules\Commerce\Models\OrderItem;
use App\Modules\Commerce\Models\Product;
use App\Modules\Commerce\Models\ProductReview;
use App\Modules\Commerce\Models\ProductVariant;
use App\Modules\Commerce\Models\Size;
use App\Modules\Commerce\Models\Wishlist;
use App\Modules\CommercialEngines\Models\Auction;
use App\Modules\CommercialEngines\Models\AuctionBid;
use App\Modules\Community\Models\CommunityPost;
use App\Modules\Creators\Models\CommunityDesign;
use App\Modules\Creators\Models\DesignVote;
use App\Modules\Exchange\Models\ExchangeListing;
use App\Modules\Experience\Models\Outlet;
use App\Modules\Experience\Models\RunwayLook;
use App\Modules\Humanity\Models\HumanityImpact;
use App\Modules\IdentityCRM\Models\UserAddress;
use App\Modules\IdentityCRM\Models\UserMeasurement;
use App\Modules\Passport\Models\ProductPassport;
use App\Modules\Supply\Models\Factory;
use App\Modules\Supply\Models\Material;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class RealisticStorefrontSeeder extends Seeder
{
    public function run(): void
    {
        $members = $this->seedMembersAndAddresses();
        $meta = $this->seedCatalogMetadata();
        $products = $this->seedAdditionalProductsAndVariants($meta);
        $this->seedProductVariants($products, $meta);
        $this->seedReviewsCouponsAndWishlists($members, $products);
        $this->seedRunwayAndCreatorEcosystem($members, $products);
        $this->seedAuctionsAndExchanges($members, $products);
        $this->seedOrdersImpactsAndPassports($members, $products);
        $this->seedCommunityAndGovernance($members);
        $this->seedMediaAssets();
    }

    /**
     * @return array<string, User>
     */
    private function seedMembersAndAddresses(): array
    {
        $profiles = [
            'maya' => [
                'name' => 'Maya Rahman',
                'email' => 'maya.rahman@example.com',
                'role' => 'creator',
                'membership_tier' => 'gold',
                'points_balance' => 2150,
                'anniversary_credit_balance' => 65.00,
                'phone' => '+880-1711-555019',
                'country' => 'Bangladesh',
                'address' => [
                    'label' => 'HOME',
                    'address_line_1' => 'House 18, Road 11, Banani',
                    'city' => 'Dhaka',
                    'postal_code' => '1213',
                ],
                'measurements' => ['chest' => 88.0, 'waist' => 68.0, 'hips' => 94.0, 'height' => 165.0, 'fit_preference' => 'tailored'],
            ],
            'elena' => [
                'name' => 'Elena Rossi',
                'email' => 'elena.rossi@example.com',
                'role' => 'creator',
                'membership_tier' => 'platinum',
                'points_balance' => 4600,
                'anniversary_credit_balance' => 150.00,
                'phone' => '+39-02-5550184',
                'country' => 'Italy',
                'address' => [
                    'label' => 'ATELIER',
                    'address_line_1' => 'Via Montenapoleone 14',
                    'city' => 'Milan',
                    'postal_code' => '20121',
                ],
                'measurements' => ['chest' => 90.0, 'waist' => 67.0, 'hips' => 95.0, 'height' => 174.0, 'fit_preference' => 'slim'],
            ],
            'kenji' => [
                'name' => 'Kenji Takahashi',
                'email' => 'kenji.takahashi@example.com',
                'role' => 'customer',
                'membership_tier' => 'silver',
                'points_balance' => 1240,
                'anniversary_credit_balance' => 25.00,
                'phone' => '+81-3-5550-0142',
                'country' => 'Japan',
                'address' => [
                    'label' => 'HOME',
                    'address_line_1' => '5-7-21 Minami-Aoyama, Minato-ku',
                    'city' => 'Tokyo',
                    'postal_code' => '107-0062',
                ],
                'measurements' => ['chest' => 98.0, 'waist' => 80.0, 'hips' => 96.0, 'height' => 178.0, 'fit_preference' => 'relaxed'],
            ],
            'tariq' => [
                'name' => 'Tariq Al-Rashid',
                'email' => 'tariq.alrashid@example.com',
                'role' => 'customer',
                'membership_tier' => 'gold',
                'points_balance' => 1820,
                'anniversary_credit_balance' => 40.00,
                'phone' => '+968-2455-0193',
                'country' => 'Oman',
                'address' => [
                    'label' => 'HOME',
                    'address_line_1' => 'Villa 42, Al Mouj Waterfront',
                    'city' => 'Muscat',
                    'postal_code' => '138',
                ],
                'measurements' => ['chest' => 102.0, 'waist' => 85.0, 'hips' => 99.0, 'height' => 181.0, 'fit_preference' => 'regular'],
            ],
            'camille' => [
                'name' => 'Camille Laurent',
                'email' => 'camille.laurent@example.com',
                'role' => 'customer',
                'membership_tier' => 'citizen',
                'points_balance' => 180,
                'anniversary_credit_balance' => 0.00,
                'phone' => '+44-20-7946-0821',
                'country' => 'United Kingdom',
                'address' => [
                    'label' => 'HOME',
                    'address_line_1' => '29 Mount Street, Mayfair',
                    'city' => 'London',
                    'postal_code' => 'W1K 2TH',
                ],
                'measurements' => ['chest' => 86.0, 'waist' => 65.0, 'hips' => 91.0, 'height' => 169.0, 'fit_preference' => 'tailored'],
            ],
            'amara' => [
                'name' => 'Amara Okafor',
                'email' => 'amara.okafor@example.com',
                'role' => 'creator',
                'membership_tier' => 'silver',
                'points_balance' => 980,
                'anniversary_credit_balance' => 20.00,
                'phone' => '+971-4-555-0177',
                'country' => 'United Arab Emirates',
                'address' => [
                    'label' => 'WORK',
                    'address_line_1' => 'Building 7, Dubai Design District',
                    'city' => 'Dubai',
                    'postal_code' => '00000',
                ],
                'measurements' => ['chest' => 91.0, 'waist' => 71.0, 'hips' => 98.0, 'height' => 176.0, 'fit_preference' => 'oversized'],
            ],
        ];

        $members = [];

        foreach ($profiles as $key => $profile) {
            $user = User::updateOrCreate(
                ['email' => $profile['email']],
                [
                    'name' => $profile['name'],
                    'password' => Hash::make('password'),
                    'role' => $profile['role'],
                    'status' => 'active',
                    'membership_tier' => $profile['membership_tier'],
                    'points_balance' => $profile['points_balance'],
                    'anniversary_credit_balance' => $profile['anniversary_credit_balance'],
                    'phone' => $profile['phone'],
                    'country' => $profile['country'],
                    'email_verified_at' => now(),
                ]
            );

            $user->syncRoles([$profile['role']]);

            UserAddress::updateOrCreate(
                ['user_id' => $user->id, 'label' => $profile['address']['label']],
                [
                    'recipient_name' => $user->name,
                    'phone' => $user->phone,
                    'address_line_1' => $profile['address']['address_line_1'],
                    'city' => $profile['address']['city'],
                    'postal_code' => $profile['address']['postal_code'],
                    'country' => $user->country,
                    'is_default' => true,
                ]
            );

            UserMeasurement::updateOrCreate(
                ['user_id' => $user->id],
                [
                    ...$profile['measurements'],
                    'style_preferences' => ['tailored', 'minimal', 'editorial'],
                ]
            );

            $members[$key] = $user;
        }

        $creator = User::where('email', 'creator@ltjfashion.com')->first();
        if ($creator) {
            $members['creator'] = $creator;
        }

        $admin = User::where('email', 'admin@ltjfashion.com')->first();
        if ($admin) {
            $members['admin'] = $admin;
        }

        return $members;
    }

    /**
     * @return array{brands: array<string, Brand>, sizes: array<string, Size>, colors: array<string, Color>, categories: array<string, int>}
     */
    private function seedCatalogMetadata(): array
    {
        $brandsData = [
            ['name' => 'La Toya FAST', 'slug' => 'la-toya-fast', 'description' => 'Rapid 45-day ready-to-wear capsules co-created with our global community.'],
            ['name' => 'LTJ Prestige', 'slug' => 'ltj-prestige', 'description' => 'Numbered Italian couture editions backed by serialized RFID/NFC passports.'],
            ['name' => 'Maison Atelier', 'slug' => 'maison-atelier', 'description' => 'Modular tailoring engineered for personal monogramming and custom finishes.'],
            ['name' => 'LTJ Circular', 'slug' => 'ltj-circular', 'description' => 'Authenticated resale, archive restoration, and trade-in garments.'],
        ];

        $brands = [];
        foreach ($brandsData as $brand) {
            $brands[$brand['slug']] = Brand::updateOrCreate(
                ['slug' => $brand['slug']],
                [...$brand, 'status' => 'active']
            );
        }

        $sizeRows = [
            ['name' => 'XS', 'sort_order' => 0],
            ['name' => 'S', 'sort_order' => 1],
            ['name' => 'M', 'sort_order' => 2],
            ['name' => 'L', 'sort_order' => 3],
            ['name' => 'XL', 'sort_order' => 4],
            ['name' => 'XXL', 'sort_order' => 5],
        ];

        $sizes = [];
        foreach ($sizeRows as $row) {
            $sizes[$row['name']] = Size::firstOrCreate(
                ['name' => $row['name']],
                ['sort_order' => $row['sort_order'], 'status' => 'active']
            );
        }

        $colorRows = [
            'Obsidian' => '#111115',
            'Champagne' => '#E7C888',
            'Crimson' => '#B80B1E',
            'Ivory' => '#F5EFE6',
            'Blush Rose' => '#F2B8C6',
            'Sage Mint' => '#A7D7C5',
            'Slate Navy' => '#1E293B',
            'Espresso' => '#2E2118',
        ];

        $colors = [];
        foreach ($colorRows as $name => $hex) {
            $colors[$name] = Color::firstOrCreate(
                ['name' => $name],
                ['hex_code' => $hex, 'status' => 'active']
            );
        }

        $categories = Category::pluck('id', 'name')->all();

        return compact('brands', 'sizes', 'colors', 'categories');
    }

    /**
     * @param  array{brands: array<string, Brand>, sizes: array<string, Size>, colors: array<string, Color>, categories: array<string, int>}  $meta
     * @return array<string, Product>
     */
    private function seedAdditionalProductsAndVariants(array $meta): array
    {
        $every45 = Collection::where('slug', 'every-45-drop-01')->first();
        $prestige = Collection::where('slug', 'ltj-prestige-legacy')->first();
        $cats = $meta['categories'];

        $newProducts = [
            [
                'sku' => 'LTJ-FAST-014',
                'collection_id' => $every45?->id,
                'brand_id' => $meta['brands']['la-toya-fast']->id,
                'category_id' => $cats['Trousers'] ?? null,
                'name' => 'Sand Wide-Leg Linen Trouser',
                'slug' => 'sand-wide-leg-linen-trouser',
                'description' => 'Breathable tailored flax-linen trousers with crisp front pleats and elongated architectural drape.',
                'tier' => 'fast',
                'base_price' => 64.00,
                'min_bargain_price' => 58.00,
                'auto_accept_bargain_price' => 61.00,
                'is_customizable' => false,
                'is_featured' => true,
                'stock_qty' => 160,
                'brand_locked_config' => ['fabric' => 'Belgian Washed Flax Linen', 'waist' => 'High-Rise Tailored Tab'],
                'customizable_zones_config' => [],
            ],
            [
                'sku' => 'LTJ-FAST-015',
                'collection_id' => $every45?->id,
                'brand_id' => $meta['brands']['la-toya-fast']->id,
                'category_id' => $cats['Blazers'] ?? null,
                'name' => 'Mint Oversized Tailored Blazer',
                'slug' => 'mint-oversized-tailored-blazer',
                'description' => 'Relaxed double-button studio blazer cut in fluid pastel sage twill with horn buttons.',
                'tier' => 'fast',
                'base_price' => 89.00,
                'min_bargain_price' => 81.00,
                'auto_accept_bargain_price' => 85.00,
                'is_customizable' => true,
                'is_featured' => true,
                'stock_qty' => 105,
                'brand_locked_config' => ['lining' => 'Breathable Bemberg Cupro', 'lapel' => 'Peak Structured Lapel'],
                'customizable_zones_config' => [['zone' => 'colorway', 'label' => 'Twill Shade', 'options' => ['#A7D7C5', '#F2B8C6', '#111115']]],
            ],
            [
                'sku' => 'LTJ-PRES-003',
                'collection_id' => $prestige?->id,
                'brand_id' => $meta['brands']['ltj-prestige']->id,
                'category_id' => $cats['Blazers'] ?? null,
                'name' => 'Crimson Structured Runway Suit',
                'slug' => 'crimson-structured-runway-suit',
                'description' => 'Signature two-piece crimson wool-silk runway suit with hand-padded shoulders and NFC provenance seal.',
                'tier' => 'prestige',
                'base_price' => 1290.00,
                'min_bargain_price' => 1165.00,
                'auto_accept_bargain_price' => 1225.00,
                'is_customizable' => true,
                'is_featured' => true,
                'stock_qty' => 18,
                'brand_locked_config' => ['atelier' => 'Milan Couture House', 'passport' => 'Embedded RFID/NFC Seal'],
                'customizable_zones_config' => [['zone' => 'monogram', 'label' => 'Interior Label Engraving', 'options' => ['Custom Name', 'Edition Number']]],
            ],
        ];

        $products = Product::all()->keyBy('sku')->all();

        foreach ($newProducts as $entry) {

            $product = Product::updateOrCreate(
                ['sku' => $entry['sku']],
                [
                    ...$entry,
                    'is_exchangeable' => true,
                    'exchange_credit_pct' => $entry['tier'] === 'prestige' ? 75 : 70,
                    'status' => 'active',
                ]
            );

            $products[$product->sku] = $product;
        }

        // Backfill brand_id on original 9 seeded products if null
        Product::where('tier', 'prestige')->whereNull('brand_id')->update(['brand_id' => $meta['brands']['ltj-prestige']->id]);
        Product::where('tier', 'fast')->whereNull('brand_id')->update(['brand_id' => $meta['brands']['la-toya-fast']->id]);

        return $products;
    }

    /**
     * Give every garment the full size run in each of its colorways.
     *
     * @param  array<string, Product>  $products
     * @param  array{sizes: array<string, Size>, colors: array<string, Color>}  $meta
     */
    private function seedProductVariants(array $products, array $meta): void
    {
        $colorways = [
            'LTJ-FAST-001' => ['Obsidian', 'Slate Navy', 'Ivory'],
            'LTJ-FAST-002' => ['Obsidian', 'Champagne', 'Slate Navy'],
            'LTJ-FAST-003' => ['Obsidian', 'Ivory', 'Espresso'],
            'LTJ-FAST-004' => ['Obsidian', 'Espresso', 'Slate Navy'],
            'LTJ-FAST-014' => ['Ivory', 'Champagne', 'Sage Mint'],
            'LTJ-FAST-015' => ['Sage Mint', 'Blush Rose', 'Obsidian'],
            'LTJ-PRES-001' => ['Crimson', 'Obsidian'],
            'LTJ-PRES-002' => ['Ivory', 'Champagne'],
            'LTJ-PRES-003' => ['Crimson', 'Obsidian'],
        ];
        $sizeNames = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

        foreach ($colorways as $productSku => $colorNames) {
            if (! isset($products[$productSku])) {
                continue;
            }

            $product = $products[$productSku];
            $stockPerVariant = max(1, intdiv($product->stock_qty, count($sizeNames) * count($colorNames)));

            foreach ($sizeNames as $sizeName) {
                foreach ($colorNames as $colorName) {
                    ProductVariant::firstOrCreate(
                        [
                            'product_id' => $product->id,
                            'size_id' => $meta['sizes'][$sizeName]->id,
                            'color_id' => $meta['colors'][$colorName]->id,
                        ],
                        [
                            'sku' => strtoupper($productSku.'-'.$sizeName.'-'.substr($colorName, 0, 3)),
                            'price_adjustment' => 0.00,
                            'stock_qty' => $stockPerVariant,
                        ]
                    );
                }
            }
        }
    }

    /**
     * @param  array<string, User>  $members
     * @param  array<string, Product>  $products
     */
    private function seedReviewsCouponsAndWishlists(array $members, array $products): void
    {
        Coupon::updateOrCreate(
            ['code' => 'PRESTIGE50'],
            [
                'title' => '$50 OFF Prestige Editions',
                'subtitle' => 'Applicable to numbered couture pieces over $400',
                'badge_text' => '$50 OFF',
                'discount_type' => 'flat',
                'discount_value' => 50.00,
                'min_order_amount' => 400.00,
                'category_slug' => 'prestige',
                'first_order_only' => false,
                'accent_tone' => 'champagne',
                'is_active' => true,
            ]
        );

        $reviews = [
            ['LTJ-FAST-014', 'maya', 5, 'Airy linen drape', 'Tailored front pleats hold nicely even in warm weather.'],
            ['LTJ-FAST-014', 'amara', 5, 'Effortless wide leg', 'Length hits right over sneakers or boots.'],
            ['LTJ-FAST-015', 'camille', 5, 'Fresh mint tone', 'Relaxed silhouette that elevates monochrome basics.'],
            ['LTJ-FAST-015', 'tariq', 4, 'Structured shoulders', 'Cupro lining breathes well during evening wear.'],
            ['LTJ-PRES-003', 'elena', 5, 'Showstopping crimson cut', 'Milanese shoulder work and silk drape justify every detail.'],
            ['LTJ-PRES-003', 'maya', 5, 'Authentic NFC certificate', 'Scanning the sewn-in passport worked cleanly out of the trunk.'],
            ['LTJ-FAST-002', 'tariq', 5, 'Clean storm-flap tailoring', 'Water-repellent gabardine stood up to heavy rain in London.'],
            ['LTJ-FAST-003', 'amara', 5, 'Heavyweight organic cotton', '520gsm loopback feels substantial without stiffness.'],
            ['LTJ-FAST-004', 'kenji', 5, 'Fluid movement', 'Double pleats drape neatly without pulling at the pockets.'],
            ['LTJ-PRES-002', 'camille', 5, 'Archival craftsmanship', 'Crystal epaulettes shimmer softly under warm gallery lighting.'],
        ];

        foreach ($reviews as [$sku, $memberKey, $rating, $title, $body]) {
            if (! isset($products[$sku], $members[$memberKey])) {
                continue;
            }
            ProductReview::updateOrCreate(
                ['product_id' => $products[$sku]->id, 'user_id' => $members[$memberKey]->id],
                [
                    'rating' => $rating,
                    'title' => $title,
                    'body' => $body,
                    'is_verified_purchase' => true,
                ]
            );
        }

        $wishlistPairs = [
            ['maya', 'LTJ-PRES-003'],
            ['tariq', 'LTJ-FAST-002'],
            ['camille', 'LTJ-FAST-015'],
            ['amara', 'LTJ-FAST-014'],
        ];

        foreach ($wishlistPairs as [$memberKey, $sku]) {
            if (isset($members[$memberKey], $products[$sku])) {
                Wishlist::firstOrCreate([
                    'user_id' => $members[$memberKey]->id,
                    'product_id' => $products[$sku]->id,
                ]);
            }
        }
    }

    /**
     * @param  array<string, User>  $members
     * @param  array<string, Product>  $products
     */
    private function seedRunwayAndCreatorEcosystem(array $members, array $products): void
    {
        $every45 = Collection::where('slug', 'every-45-drop-01')->first();

        RunwayLook::updateOrCreate(
            ['title' => 'Crimson Atelier Edit'],
            [
                'collection_id' => $every45?->id,
                'product_id' => $products['LTJ-PRES-003']->id ?? null,
                'subtitle' => 'Structured crimson suiting styled with a wide-leg linen trouser.',
                'media_url' => 'look://crystal-veil',
                'media_type' => 'image',
                'category_tag' => 'clothes',
                'sort_order' => 4,
                'is_active' => true,
                'hotspots' => [
                    ['zone' => 'clothes', 'label' => 'Clothes', 'x' => 44, 'y' => 38, 'sku' => 'LTJ-PRES-003'],
                    ['zone' => 'pants', 'label' => 'Pants', 'x' => 47, 'y' => 70, 'sku' => 'LTJ-FAST-014'],
                ],
            ]
        );

        $designs = [
            [
                'code' => 'LTJ-CD-00003',
                'member' => 'elena',
                'sku' => 'LTJ-PRES-003',
                'title' => 'Velvet Meridian Suit',
                'payload' => ['lapel_trim' => 'Brushed Champagne', 'monogram' => 'ER-26', 'colorway' => '#B80B1E'],
                'status' => 'approved',
                'votes' => 642,
                'notes' => 'Shortlisted for Milan showroom presentation.',
            ],
            [
                'code' => 'LTJ-CD-00004',
                'member' => 'maya',
                'sku' => 'LTJ-FAST-015',
                'title' => 'Bengal Sage Studio Blazer',
                'payload' => ['colorway' => '#A7D7C5', 'button_finish' => 'Natural Horn', 'stitch' => 'Ivory'],
                'status' => 'approved',
                'votes' => 514,
                'notes' => 'Top community-voted spring pastel silhouette.',
            ],
            [
                'code' => 'LTJ-CD-00005',
                'member' => 'amara',
                'sku' => 'LTJ-FAST-002',
                'title' => 'Desert Horizon Trench',
                'payload' => ['lapel_trim' => 'Champagne Gold', 'belt_monogram' => '3-Letter Initials', 'colorway' => '#C9B79C'],
                'status' => 'pending_review',
                'votes' => 288,
                'notes' => 'Strong momentum from Middle East styling poll.',
            ],
        ];

        $seededDesigns = [];
        foreach ($designs as $entry) {
            if (! isset($members[$entry['member']], $products[$entry['sku']])) {
                continue;
            }
            $seededDesigns[] = CommunityDesign::updateOrCreate(
                ['design_code' => $entry['code']],
                [
                    'user_id' => $members[$entry['member']]->id,
                    'base_product_id' => $products[$entry['sku']]->id,
                    'title' => $entry['title'],
                    'customization_payload' => $entry['payload'],
                    'status' => $entry['status'],
                    'votes_count' => $entry['votes'],
                    'studio_notes' => $entry['notes'],
                ]
            );
        }

        $voters = ['maya', 'elena', 'kenji', 'tariq', 'camille', 'amara'];
        foreach ($seededDesigns as $idx => $design) {
            foreach (array_slice($voters, 0, 4 - min(2, $idx % 3)) as $voterKey) {
                if (isset($members[$voterKey])) {
                    DesignVote::firstOrCreate([
                        'community_design_id' => $design->id,
                        'user_id' => $members[$voterKey]->id,
                    ]);
                }
            }
        }
    }

    /**
     * @param  array<string, User>  $members
     * @param  array<string, Product>  $products
     */
    private function seedAuctionsAndExchanges(array $members, array $products): void
    {
        $auctionsData = [
            [
                'sku' => 'LTJ-PRES-003',
                'title' => 'Runway Finale #02 — Crimson Structured Suit (Signed)',
                'starting_bid' => 1450.00,
                'reserve_price' => 1850.00,
                'current_bid' => 1760.00,
                'status' => 'active',
                'days_left' => 4,
                'bids' => [['tariq', 1520.00], ['kenji', 1640.00], ['elena', 1760.00]],
            ],
            [
                'sku' => 'LTJ-PRES-001',
                'title' => 'Milan Atelier Proof — Sovereign Velvet Blazer (1 of 1)',
                'starting_bid' => 1350.00,
                'reserve_price' => 1700.00,
                'current_bid' => 1580.00,
                'status' => 'active',
                'days_left' => 7,
                'bids' => [['maya', 1420.00], ['amara', 1500.00], ['tariq', 1580.00]],
            ],
        ];

        foreach ($auctionsData as $entry) {
            if (! isset($products[$entry['sku']])) {
                continue;
            }
            $auction = Auction::updateOrCreate(
                ['product_id' => $products[$entry['sku']]->id, 'title' => $entry['title']],
                [
                    'starting_bid' => $entry['starting_bid'],
                    'reserve_price' => $entry['reserve_price'],
                    'current_bid' => $entry['current_bid'],
                    'starts_at' => now()->subDays(2),
                    'ends_at' => now()->addDays($entry['days_left']),
                    'status' => $entry['status'],
                ]
            );

            $bidCount = count($entry['bids']);
            foreach ($entry['bids'] as $i => [$bidderKey, $amount]) {
                if (! isset($members[$bidderKey])) {
                    continue;
                }
                AuctionBid::firstOrCreate(
                    [
                        'auction_id' => $auction->id,
                        'user_id' => $members[$bidderKey]->id,
                        'bid_amount' => $amount,
                    ],
                    [
                        'is_winning' => $i === $bidCount - 1,
                    ]
                );
            }
        }

        // Also seed bids on the original seeded gown auction if present
        $gownAuction = Auction::where('title', 'like', '%Legacy Crystal-Drape Gown%')->first();
        if ($gownAuction && isset($members['elena'], $members['tariq'])) {
            AuctionBid::firstOrCreate(['auction_id' => $gownAuction->id, 'user_id' => $members['tariq']->id, 'bid_amount' => 2600.00], ['is_winning' => false]);
            AuctionBid::firstOrCreate(['auction_id' => $gownAuction->id, 'user_id' => $members['elena']->id, 'bid_amount' => 2850.00], ['is_winning' => true]);
        }

        $exchanges = [
            [
                'seller' => 'kenji',
                'sku' => 'LTJ-FAST-014',
                'target_sku' => 'LTJ-FAST-004',
                'type' => 'swap',
                'asking_price' => null,
                'credit_amount' => 0.00,
                'condition' => 'mint',
                'desc' => 'Worn once indoors. Happy to swap for the Citizen Pleated Trouser.',
                'status' => 'active',
            ],
            [
                'seller' => 'tariq',
                'sku' => 'LTJ-FAST-015',
                'target_sku' => null,
                'type' => 'resale',
                'asking_price' => 68.00,
                'credit_amount' => 0.00,
                'condition' => 'excellent',
                'desc' => 'Includes garment bag and authenticity tag.',
                'status' => 'active',
            ],
        ];

        foreach ($exchanges as $ex) {
            if (! isset($members[$ex['seller']], $products[$ex['sku']])) {
                continue;
            }
            ExchangeListing::firstOrCreate(
                [
                    'seller_id' => $members[$ex['seller']]->id,
                    'product_id' => $products[$ex['sku']]->id,
                    'listing_type' => $ex['type'],
                ],
                [
                    'target_product_id' => $ex['target_sku'] ? ($products[$ex['target_sku']]->id ?? null) : null,
                    'asking_price' => $ex['asking_price'],
                    'credit_amount' => $ex['credit_amount'],
                    'condition_grade' => $ex['condition'],
                    'description' => $ex['desc'],
                    'status' => $ex['status'],
                ]
            );
        }
    }

    /**
     * @param  array<string, User>  $members
     * @param  array<string, Product>  $products
     */
    private function seedOrdersImpactsAndPassports(array $members, array $products): void
    {
        $ordersData = [
            [
                'order_number' => 'LTJ-ORD-20261118',
                'member' => 'maya',
                'status' => 'delivered',
                'impact_code' => 'LTJ-HUM-000103',
                'territory' => 'Bangladesh',
                'partner' => 'Bengal Dignity Relief Collective',
                'donated_item' => 'Essential Cotton Shirt Set',
                'impact_status' => 'verified',
                'items' => [['LTJ-FAST-014', 1, 64.00, 'MR']],
            ],
            [
                'order_number' => 'LTJ-ORD-20261209',
                'member' => 'kenji',
                'status' => 'delivered',
                'impact_code' => 'LTJ-HUM-000104',
                'territory' => 'Tanzania',
                'partner' => 'Tanzania Community Apparel Trust',
                'donated_item' => 'One essential clothing set',
                'impact_status' => 'verified',
                'items' => [['LTJ-FAST-004', 1, 190.00, null]],
            ],
            [
                'order_number' => 'LTJ-ORD-20261222',
                'member' => 'creator',
                'status' => 'processing',
                'impact_code' => 'LTJ-HUM-000105',
                'territory' => 'Uganda',
                'partner' => 'Uganda Youth Threads Initiative',
                'donated_item' => 'School Uniform Kit',
                'impact_status' => 'procured',
                'items' => [['LTJ-FAST-015', 1, 89.00, 'ARIA']],
            ],
            [
                'order_number' => 'LTJ-ORD-20261227',
                'member' => 'elena',
                'status' => 'pending',
                'impact_code' => 'LTJ-HUM-000106',
                'territory' => 'Ethiopia',
                'partner' => 'Addis Warmth & School Aid',
                'donated_item' => 'Warm Winter Garment',
                'impact_status' => 'allocated',
                'items' => [['LTJ-PRES-003', 1, 1290.00, 'ELENA']],
            ],
        ];

        $createdOrders = [];
        foreach ($ordersData as $ord) {
            if (! isset($members[$ord['member']])) {
                continue;
            }
            $user = $members[$ord['member']];
            $subtotal = 0.0;
            foreach ($ord['items'] as [, $qty, $price]) {
                $subtotal += $qty * $price;
            }
            $deliveryFee = $subtotal >= 60.0 ? 0.00 : 6.00;

            $order = Order::updateOrCreate(
                ['order_number' => $ord['order_number']],
                [
                    'user_id' => $user->id,
                    'order_type' => 'standard',
                    'subtotal' => $subtotal,
                    'discount_amount' => 0.00,
                    'delivery_fee' => $deliveryFee,
                    'points_redeemed' => 0,
                    'total_amount' => $subtotal + $deliveryFee,
                    'payment_status' => 'paid',
                    'fulfillment_status' => $ord['status'],
                    'humanity_contribution_id' => $ord['impact_code'],
                    'delivery_mode' => 'standard',
                ]
            );

            foreach ($ord['items'] as [$sku, $qty, $price, $monogram]) {
                if (! isset($products[$sku])) {
                    continue;
                }
                $product = $products[$sku];
                OrderItem::firstOrCreate(
                    ['order_id' => $order->id, 'product_id' => $product->id],
                    [
                        'sku' => $product->sku,
                        'product_name' => $product->name,
                        'tier' => $product->tier,
                        'quantity' => $qty,
                        'unit_price' => $price,
                        'line_total' => $qty * $price,
                        'customization_snapshot' => $monogram ? ['monogram' => $monogram] : null,
                    ]
                );
            }

            HumanityImpact::updateOrCreate(
                ['contribution_code' => $ord['impact_code']],
                [
                    'order_id' => $order->id,
                    'user_id' => $user->id,
                    'donated_item_category' => $ord['donated_item'],
                    'territory' => $ord['territory'],
                    'partner_name' => $ord['partner'],
                    'status' => $ord['impact_status'],
                    'verified_at' => $ord['impact_status'] === 'verified' ? now()->subDays(3) : null,
                ]
            );

            $createdOrders[$ord['order_number']] = $order;
        }

        // Additional territory impact in Ghana so all 6 territories display activity
        if (isset($members['tariq'])) {
            HumanityImpact::updateOrCreate(
                ['contribution_code' => 'LTJ-HUM-000107'],
                [
                    'order_id' => null,
                    'user_id' => $members['tariq']->id,
                    'donated_item_category' => 'Locally Woven Cotton Wrap',
                    'territory' => 'Ghana',
                    'partner_name' => 'Accra Local Loom Foundation',
                    'status' => 'verified',
                    'verified_at' => now()->subDays(5),
                ]
            );
        }

        $passports = [
            ['LTJ-PASS-PRES-002-0001', 'LTJ-PRES-002', 'elena', 'RFID-08B9C2D4E1', 'NFC-LTJ-C2D4E1F9A0B3', 'Italy', null],
            ['LTJ-PASS-PRES-003-0001', 'LTJ-PRES-003', 'elena', 'RFID-12F7A3E9B4', 'NFC-LTJ-7A3E9B4C1D2E', 'Italy', $createdOrders['LTJ-ORD-20261227']->id ?? null],
        ];

        foreach ($passports as [$qr, $sku, $designerKey, $rfid, $nfc, $origin, $orderId]) {
            if (! isset($products[$sku], $members[$designerKey])) {
                continue;
            }
            ProductPassport::updateOrCreate(
                ['qr_code' => $qr],
                [
                    'product_id' => $products[$sku]->id,
                    'order_id' => $orderId,
                    'rfid_uid' => $rfid,
                    'nfc_token' => $nfc,
                    'origin_country' => $origin,
                    'designer_id' => $members[$designerKey]->id,
                    'is_authentic' => true,
                ]
            );
        }
    }

    /**
     * @param  array<string, User>  $members
     */
    private function seedCommunityAndGovernance(array $members): void
    {
        $posts = [
            ['maya', 'My LTJ Look', 'Styling the Mint Blazer over Sand Linen', 'Tried the oversized mint blazer over wide-leg linen trousers for a Dhaka gallery opening — breathable and effortlessly sharp.', 48],
            ['elena', 'Design the Next 45', 'Should Drop 02 introduce structured fabric belts?', 'Hearing strong demand from Milan buyers for crimson wool-silk belts matching the Crimson Suit.', 73],
            ['kenji', 'My City, My Fashion', 'Rain-testing the Horizon Trench in Tokyo', 'A full commute in Shibuya rain and the water-repellent gabardine beaded cleanly. Sizing down one step gives a sleeker lapel fall.', 61],
            ['amara', 'Fashion Without Borders', 'Minimal tailoring notes from Dubai Design District', 'Mixing cool sage mint outerwear with ivory linen trousers brings quiet tailoring to warm daytime meetings.', 39],
            ['tariq', 'Campus Fashion League', 'Custom engraving gift idea for graduation', 'Added custom initials to the Crimson Suit interior label — came out understated and crisp.', 27],
            ['camille', 'Fashion for Humanity', 'Tracking my order impact ID in real time', 'Loved seeing the Buy One, Give One allocation update immediately from allocated to verified without exploiting beneficiary photos.', 84],
        ];

        foreach ($posts as [$memberKey, $campaign, $title, $body, $likes]) {
            if (! isset($members[$memberKey])) {
                continue;
            }
            CommunityPost::firstOrCreate(
                ['user_id' => $members[$memberKey]->id, 'title' => $title],
                [
                    'campaign' => $campaign,
                    'body' => $body,
                    'likes_count' => $likes,
                ]
            );
        }

        $polls = [
            [
                'question' => 'Which signature color should anchor Every 45 — Drop 02?',
                'topic' => 'collection',
                'options' => ['Velvet Cherry Crimson', 'Desert Champagne Sand', 'Emerald Atelier Silk', 'Periwinkle Dusk'],
                'votes' => ['maya' => 0, 'elena' => 0, 'kenji' => 1, 'tariq' => 2, 'camille' => 0, 'amara' => 1],
            ],
            [
                'question' => 'Preferred flagship pop-up city for Autumn 2027?',
                'topic' => 'experience',
                'options' => ['Tokyo (Minami-Aoyama)', 'London (Mayfair)', 'Dubai (d3)', 'Dhaka (Banani)'],
                'votes' => ['maya' => 3, 'elena' => 1, 'kenji' => 0, 'tariq' => 2, 'camille' => 1, 'amara' => 2],
            ],
        ];

        foreach ($polls as $pollData) {
            $pollId = DB::table('parliament_polls')->where('question', $pollData['question'])->value('id');
            if (! $pollId) {
                $pollId = DB::table('parliament_polls')->insertGetId([
                    'question' => $pollData['question'],
                    'topic' => $pollData['topic'],
                    'options' => json_encode($pollData['options']),
                    'is_active' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            foreach ($pollData['votes'] as $voterKey => $optionIndex) {
                if (! isset($members[$voterKey])) {
                    continue;
                }
                DB::table('parliament_poll_votes')->updateOrInsert(
                    ['parliament_poll_id' => $pollId, 'user_id' => $members[$voterKey]->id],
                    ['option_index' => $optionIndex, 'created_at' => now(), 'updated_at' => now()]
                );
            }
        }

        $followEdges = [
            ['maya', 'elena'],
            ['maya', 'creator'],
            ['kenji', 'elena'],
            ['kenji', 'maya'],
            ['tariq', 'creator'],
            ['camille', 'elena'],
            ['amara', 'maya'],
            ['elena', 'creator'],
        ];

        foreach ($followEdges as [$followerKey, $followingKey]) {
            if (! isset($members[$followerKey], $members[$followingKey])) {
                continue;
            }
            DB::table('user_follows')->insertOrIgnore([
                'follower_id' => $members[$followerKey]->id,
                'following_id' => $members[$followingKey]->id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $outlets = [
            ['code' => 'LTJ-NYC-01', 'name' => 'La Toya FAST SoHo Flagship', 'country' => 'United States', 'outlet_type' => 'flagship', 'launch_year' => 2026],
            ['code' => 'LTJ-MIL-01', 'name' => 'Maison Atelier Via Montenapoleone', 'country' => 'Italy', 'outlet_type' => 'flagship', 'launch_year' => 2026],
            ['code' => 'LTJ-LDN-01', 'name' => 'Mayfair Couture Salon', 'country' => 'United Kingdom', 'outlet_type' => 'partner_franchise', 'launch_year' => 2027],
            ['code' => 'LTJ-DXB-01', 'name' => 'Dubai Design District Gallery', 'country' => 'United Arab Emirates', 'outlet_type' => 'partner_franchise', 'launch_year' => 2027],
        ];

        foreach ($outlets as $outlet) {
            Outlet::updateOrCreate(['code' => $outlet['code']], [...$outlet, 'has_humanity_wall' => true, 'is_active' => true]);
        }

        $factories = [
            ['name' => 'Atelier Sartoria Milano', 'country' => 'Italy', 'specialty' => 'Prestige Couture Tailoring', 'target_allocation_pct' => 25],
            ['name' => 'Bengal Heritage Knitworks', 'country' => 'Bangladesh', 'specialty' => 'Organic Fleece & Linen', 'target_allocation_pct' => 75],
        ];

        foreach ($factories as $factory) {
            Factory::updateOrCreate(['name' => $factory['name']], [...$factory, 'is_active' => true]);
        }

        $materials = [
            ['sku' => 'MAT-SILK-001', 'name' => 'Como Silk Charmeuse 22mm', 'category' => 'fabric', 'stock_days_coverage' => 75, 'unit' => 'meters', 'quantity_on_hand' => 420.00],
            ['sku' => 'MAT-COT-520', 'name' => '520gsm Organic Loopback Cotton', 'category' => 'fabric', 'stock_days_coverage' => 90, 'unit' => 'meters', 'quantity_on_hand' => 1180.00],
            ['sku' => 'MAT-LIN-014', 'name' => 'Belgian Washed Flax Linen', 'category' => 'fabric', 'stock_days_coverage' => 65, 'unit' => 'meters', 'quantity_on_hand' => 640.00],
        ];

        foreach ($materials as $material) {
            Material::updateOrCreate(['sku' => $material['sku']], $material);
        }
    }

    private function seedMediaAssets(): void
    {
        $angles = ['000.jpg', '090.jpg', '180.jpg', '270.jpg'];

        Product::query()->get()->each(function (Product $product) use ($angles): void {
            $slug = $product->slug;
            $gallery = [];

            foreach ($angles as $angle) {
                $relative = "products/{$slug}/{$angle}";
                if (file_exists(storage_path("app/public/{$relative}"))) {
                    $gallery[] = $relative;
                }
            }

            if ($gallery !== []) {
                $product->update([
                    'thumbnail_path' => $gallery[0],
                    'gallery' => $gallery,
                ]);
            }
        });

        $runwayMap = [
            'The open back' => '/storage/runway/open-back.jpg',
            'Silver night walk' => '/storage/runway/silver-night.jpg',
            'Crystal veil' => '/storage/runway/crystal-veil.jpg',
            'Crimson Atelier Edit' => '/storage/runway/crimson-atelier.jpg',
        ];

        foreach ($runwayMap as $title => $mediaUrl) {
            $relative = ltrim(str_replace('/storage/', '', $mediaUrl), '/');
            if (file_exists(storage_path("app/public/{$relative}"))) {
                RunwayLook::where('title', $title)->update([
                    'media_url' => $mediaUrl,
                    'media_type' => 'image',
                ]);
            }
        }

        Brand::query()->get()->each(function (Brand $brand): void {
            $relative = "brands/{$brand->slug}.svg";
            if (file_exists(storage_path("app/public/{$relative}"))) {
                $brand->update(['logo_path' => $relative]);
            }
        });
    }
}
