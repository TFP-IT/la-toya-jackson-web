<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Commerce\Models\Collection;
use App\Modules\Commerce\Models\Color;
use App\Modules\Commerce\Models\Coupon;
use App\Modules\Commerce\Models\Order;
use App\Modules\Commerce\Models\Product;
use App\Modules\Commerce\Models\ProductReview;
use App\Modules\Commerce\Models\ProductVariant;
use App\Modules\Commerce\Models\Size;
use App\Modules\Commerce\Models\Wishlist;
use App\Modules\CommercialEngines\Models\Auction;
use App\Modules\CommercialEngines\Models\BargainOffer;
use App\Modules\Creators\Models\CommunityDesign;
use App\Modules\Exchange\Models\ExchangeListing;
use App\Modules\Experience\Models\RunwayLook;
use App\Modules\Humanity\Models\HumanityImpact;
use App\Modules\IdentityCRM\Models\UserAddress;
use App\Modules\IdentityCRM\Models\UserMeasurement;
use App\Modules\LoyaltyPoints\Models\WalletTransaction;
use App\Modules\Passport\Models\ProductPassport;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(RbacSeeder::class);

        $admin = User::updateOrCreate(
            ['email' => 'admin@ltjfashion.com'],
            [
                'name' => 'LTJ Super Admin',
                'password' => Hash::make('password'),
                'role' => 'super_admin',
                'status' => 'active',
                'membership_tier' => 'legacy',
                'points_balance' => 25000,
                'anniversary_credit_balance' => 365.00,
                'phone' => '+1-310-555-0100',
                'country' => 'United States',
                'email_verified_at' => now(),
            ]
        );
        $admin->syncRoles(['super_admin']);

        $creator = User::updateOrCreate(
            ['email' => 'creator@ltjfashion.com'],
            [
                'name' => 'Aria Vance',
                'password' => Hash::make('password'),
                'role' => 'creator',
                'status' => 'active',
                'membership_tier' => 'gold',
                'points_balance' => 4850,
                'anniversary_credit_balance' => 120.00,
                'phone' => '+1-212-555-0145',
                'country' => 'United States',
                'email_verified_at' => now(),
            ]
        );
        $creator->syncRoles(['creator']);

        UserMeasurement::updateOrCreate(
            ['user_id' => $creator->id],
            [
                'chest' => 92.5,
                'waist' => 70.0,
                'hips' => 96.0,
                'height' => 172.0,
                'fit_preference' => 'tailored',
                'style_preferences' => ['structured', 'avant-garde', 'monochrome', 'gold-hardware'],
            ]
        );

        $every45 = Collection::updateOrCreate(
            ['slug' => 'every-45-drop-01'],
            [
                'name' => 'Every 45 - Drop 01',
                'description' => 'Our signature 45-day rapid luxury drop celebrating global streetwear and community-voted silhouettes.',
                'type' => 'every_45',
                'launch_date' => now()->addDays(18),
                'is_early_bird_active' => true,
                'status' => 'active',
            ]
        );

        $prestige = Collection::updateOrCreate(
            ['slug' => 'ltj-prestige-legacy'],
            [
                'name' => 'LTJ Prestige Legacy',
                'description' => 'Numbered couture editions with RFID/NFC Digital Passports and heritage Italian craftsmanship.',
                'type' => 'prestige',
                'launch_date' => now()->subDays(10),
                'is_early_bird_active' => false,
                'status' => 'active',
            ]
        );

        $productsData = [
            [
                'collection_id' => $every45->id,
                'sku' => 'LTJ-FAST-001',
                'name' => 'Democracy Architectural Bomber',
                'slug' => 'democracy-architectural-bomber',
                'description' => 'Satin-weave cropped bomber engineered for modular sleeve and back-panel customization.',
                'tier' => 'fast',
                'base_price' => 240.00,
                'min_bargain_price' => 195.00,
                'auto_accept_bargain_price' => 220.00,
                'is_customizable' => true,
                'stock_qty' => 180,
                'brand_locked_config' => [
                    'silhouette' => 'LTJ Boxy Cropped Bomber',
                    'collar_embroidery' => 'LTJ FAST Crown Emblem',
                    'lining_seal' => 'Authenticated Jacquard Monogram',
                    'hardware_alloy' => 'Brushed Champagne Gold',
                ],
                'customizable_zones_config' => [
                    ['zone' => 'sleeve_patch', 'label' => 'Left Sleeve Patch', 'options' => ['Geometric Sun', 'Global Unity', 'Minimal Bar', 'None']],
                    ['zone' => 'back_panel', 'label' => 'Back Artwork Panel', 'options' => ['Gold Foil Crest', 'Democracy Manifesto', 'Abstract Echo', 'Solid']],
                    ['zone' => 'zipper_pull', 'label' => 'Zipper Pull Finish', 'options' => ['Obsidian', 'Rose Gold', 'Champagne Gold']],
                    ['zone' => 'colorway', 'label' => 'Shell Palette', 'options' => ['#111111', '#1E293B', '#4A1D1F', '#E7DFD5']],
                ],
            ],
            [
                'collection_id' => $every45->id,
                'sku' => 'LTJ-FAST-002',
                'name' => 'FAST Horizon Utility Trench',
                'slug' => 'fast-horizon-utility-trench',
                'description' => 'Water-repellent belted trench balancing crisp tailoring with community-designed storm flaps.',
                'tier' => 'fast',
                'base_price' => 310.00,
                'min_bargain_price' => 255.00,
                'auto_accept_bargain_price' => 285.00,
                'is_customizable' => true,
                'stock_qty' => 120,
                'brand_locked_config' => [
                    'silhouette' => 'Double-Breasted Extended Trench',
                    'belt_buckle' => 'Engraved LTJ Signet',
                    'seam_taping' => 'Signature Ivory Contrast',
                ],
                'customizable_zones_config' => [
                    ['zone' => 'lapel_trim', 'label' => 'Lapel Piping', 'options' => ['Tone-on-Tone', 'Champagne Gold', 'Crimson Thread']],
                    ['zone' => 'belt_monogram', 'label' => 'Belt Tip Monogram', 'options' => ['3-Letter Initials', 'None']],
                    ['zone' => 'colorway', 'label' => 'Gabardine Tone', 'options' => ['#2C2A29', '#C9B79C', '#1F2A30']],
                ],
            ],
            [
                'collection_id' => $every45->id,
                'sku' => 'LTJ-FAST-003',
                'name' => 'Unity Sculpted Hoodie',
                'slug' => 'unity-sculpted-hoodie',
                'description' => '520gsm organic cotton fleece with drop-shoulder volume and lock-stitched heritage branding.',
                'tier' => 'fast',
                'base_price' => 145.00,
                'min_bargain_price' => 118.00,
                'auto_accept_bargain_price' => 132.00,
                'is_customizable' => true,
                'stock_qty' => 340,
                'brand_locked_config' => [
                    'fabric' => '520gsm Organic Loopback Cotton',
                    'chest_seal' => 'Tonal LTJ Raised Silicone',
                    'hood_architecture' => 'Double-Lined No-Drawstring',
                ],
                'customizable_zones_config' => [
                    ['zone' => 'back_print', 'label' => 'Back Statement Print', 'options' => ['The Fashion Democracy', '45-Day Edition Stamp', 'Blank']],
                    ['zone' => 'cuff_stitch', 'label' => 'Cuff Accent Stitch', 'options' => ['Gold', 'Ivory', 'Obsidian']],
                    ['zone' => 'colorway', 'label' => 'Fleece Color', 'options' => ['#0D0D0D', '#F5F0E6', '#3A3A3A', '#5C4033']],
                ],
            ],
            [
                'collection_id' => $every45->id,
                'sku' => 'LTJ-FAST-004',
                'name' => 'Citizen Pleated Wide Trouser',
                'slug' => 'citizen-pleated-wide-trouser',
                'description' => 'Fluid wool-blend trousers built for everyday movement and effortless high-low styling.',
                'tier' => 'fast',
                'base_price' => 190.00,
                'min_bargain_price' => 155.00,
                'auto_accept_bargain_price' => 175.00,
                'is_customizable' => false,
                'stock_qty' => 210,
                'brand_locked_config' => [
                    'silhouette' => 'High-Waist Double Pleat',
                    'waistband' => 'Extended Tab with LTJ Bar',
                    'hem_finish' => '4cm Blind Tailored Cuff',
                ],
                'customizable_zones_config' => [],
            ],
            [
                'collection_id' => $prestige->id,
                'sku' => 'LTJ-PRES-001',
                'name' => 'Sovereign Velvet Couture Blazer',
                'slug' => 'sovereign-velvet-couture-blazer',
                'description' => 'Hand-finished silk-velvet evening blazer featuring serialized gold bullion lapels and NFC passport.',
                'tier' => 'prestige',
                'base_price' => 1280.00,
                'min_bargain_price' => 1080.00,
                'auto_accept_bargain_price' => 1190.00,
                'is_customizable' => true,
                'stock_qty' => 25,
                'brand_locked_config' => [
                    'atelier' => 'Milan Heritage House',
                    'lapel_crest' => 'Serialized 24k-Plated LTJ Brooch',
                    'passport' => 'Embedded RFID/NFC Digital Certificate',
                    'interior_label' => 'Numbered Edition Plate (1 of 25)',
                ],
                'customizable_zones_config' => [
                    ['zone' => 'inner_lining', 'label' => 'Silk Lining Artwork', 'options' => ['Royal Gold Damask', 'Midnight Starlight', 'Obsidian Satin']],
                    ['zone' => 'pocket_square', 'label' => 'Integrated Silk Square', 'options' => ['Ivory Edge', 'Gold Foil', 'Emerald']],
                    ['zone' => 'monogram', 'label' => 'Interior Label Engraving', 'options' => ['Custom Name / Date', 'Edition Number Only']],
                ],
            ],
            [
                'collection_id' => $prestige->id,
                'sku' => 'LTJ-PRES-002',
                'name' => 'Legacy Crystal-Drape Gown',
                'slug' => 'legacy-crystal-drape-gown',
                'description' => 'Floor-sweeping bias-cut silk charmeuse gown accented with hand-set crystal epaulettes.',
                'tier' => 'prestige',
                'base_price' => 2450.00,
                'min_bargain_price' => 2100.00,
                'auto_accept_bargain_price' => 2300.00,
                'is_customizable' => false,
                'stock_qty' => 10,
                'brand_locked_config' => [
                    'fabric' => '100% Como Silk Charmeuse',
                    'embellishment' => 'Hand-Set Swarovski Epaulettes',
                    'passport' => 'Embedded RFID/NFC Digital Certificate',
                    'packaging' => 'LTJ Archive Trunk Included',
                ],
                'customizable_zones_config' => [],
            ],
            [
                'collection_id' => $every45->id,
                'sku' => 'LTJ-FAST-005',
                'name' => 'Sculpted Rose-Tint Atelier Sunglasses',
                'slug' => 'sculpted-rose-tint-atelier-sunglasses',
                'description' => 'Hand-beveled bio-acetate frames with brushed champagne hinge pins and UV400 rose-smoke lenses.',
                'tier' => 'fast',
                'base_price' => 46.00,
                'min_bargain_price' => 42.00,
                'auto_accept_bargain_price' => 44.00,
                'is_customizable' => false,
                'is_featured' => true,
                'stock_qty' => 140,
                'brand_locked_config' => [
                    'material' => 'Mazzucchelli Bio-Acetate',
                    'hinge' => 'Five-Barrel Champagne Gold',
                ],
                'customizable_zones_config' => [],
            ],
            [
                'collection_id' => $every45->id,
                'sku' => 'LTJ-FAST-006',
                'name' => 'Horizon Structured Couture Tote Bag',
                'slug' => 'horizon-structured-couture-tote-bag',
                'description' => 'Architectural smooth-calfskin structured handbag with embossed LTJ emblem and removable crossbody strap.',
                'tier' => 'fast',
                'base_price' => 79.00,
                'min_bargain_price' => 71.00,
                'auto_accept_bargain_price' => 75.00,
                'is_customizable' => true,
                'is_featured' => true,
                'stock_qty' => 95,
                'brand_locked_config' => [
                    'exterior' => 'Full-Grain Italian Pebbled Leather',
                    'clasp' => 'Brushed Gold Architectural Frame',
                ],
                'customizable_zones_config' => [
                    ['zone' => 'monogram', 'label' => 'Engraved Luggage Tag', 'options' => ['Gold Monogram', 'No Tag']],
                ],
            ],
            [
                'collection_id' => $every45->id,
                'sku' => 'LTJ-FAST-007',
                'name' => 'Ivory Architectural Ankle Boots',
                'slug' => 'ivory-architectural-ankle-boots',
                'description' => 'Sculpted square-toe leather boots anchored by a brushed champagne stiletto heel and cushioned lambskin sole.',
                'tier' => 'fast',
                'base_price' => 98.00,
                'min_bargain_price' => 88.00,
                'auto_accept_bargain_price' => 93.00,
                'is_customizable' => false,
                'is_featured' => true,
                'stock_qty' => 70,
                'brand_locked_config' => [
                    'upper' => 'Supple Ivory Nappa Leather',
                    'sole' => 'Hand-Stitched Buffed Calfskin',
                ],
                'customizable_zones_config' => [],
            ],
        ];

        $products = [];
        foreach ($productsData as $data) {
            $products[$data['sku']] = Product::updateOrCreate(
                ['sku' => $data['sku']],
                $data
            );
        }

        $sizes = [
            'S' => Size::firstOrCreate(['name' => 'S'], ['sort_order' => 1, 'status' => 'active']),
            'M' => Size::firstOrCreate(['name' => 'M'], ['sort_order' => 2, 'status' => 'active']),
            'L' => Size::firstOrCreate(['name' => 'L'], ['sort_order' => 3, 'status' => 'active']),
        ];

        $colors = [
            'Obsidian' => Color::firstOrCreate(['name' => 'Obsidian'], ['hex_code' => '#111115', 'status' => 'active']),
            'Champagne' => Color::firstOrCreate(['name' => 'Champagne'], ['hex_code' => '#E7C888', 'status' => 'active']),
            'Crimson' => Color::firstOrCreate(['name' => 'Crimson'], ['hex_code' => '#8B1E2B', 'status' => 'active']),
            'Ivory' => Color::firstOrCreate(['name' => 'Ivory'], ['hex_code' => '#F5EFE6', 'status' => 'active']),
        ];

        foreach (['LTJ-FAST-001', 'LTJ-FAST-002', 'LTJ-FAST-004', 'LTJ-PRES-001'] as $variantSkuBase) {
            $targetProd = $products[$variantSkuBase];
            foreach ($sizes as $sizeLabel => $sizeModel) {
                $colorModel = $variantSkuBase === 'LTJ-PRES-001' ? $colors['Crimson'] : $colors['Obsidian'];
                ProductVariant::firstOrCreate(
                    [
                        'product_id' => $targetProd->id,
                        'size_id' => $sizeModel->id,
                        'color_id' => $colorModel->id,
                    ],
                    [
                        'sku' => "{$variantSkuBase}-{$sizeLabel}",
                        'price_adjustment' => 0.00,
                        'stock_qty' => 15,
                    ]
                );
            }
        }

        CommunityDesign::updateOrCreate(
            ['design_code' => 'LTJ-CD-00001'],
            [
                'user_id' => $creator->id,
                'base_product_id' => $products['LTJ-FAST-001']->id,
                'title' => 'Solaris Democracy Bomber',
                'customization_payload' => [
                    'sleeve_patch' => 'Geometric Sun',
                    'back_panel' => 'Gold Foil Crest',
                    'zipper_pull' => 'Champagne Gold',
                    'colorway' => '#111111',
                ],
                'status' => 'pending_review',
                'votes_count' => 342,
                'studio_notes' => 'Strong community momentum in Drop 01 voting queue.',
            ]
        );

        CommunityDesign::updateOrCreate(
            ['design_code' => 'LTJ-CD-00002'],
            [
                'user_id' => $creator->id,
                'base_product_id' => $products['LTJ-FAST-003']->id,
                'title' => 'Ivory Anthem Hoodie',
                'customization_payload' => [
                    'back_print' => 'The Fashion Democracy',
                    'cuff_stitch' => 'Gold',
                    'colorway' => '#F5F0E6',
                ],
                'status' => 'approved',
                'votes_count' => 819,
                'studio_notes' => 'Approved for Every 45 - Drop 02 micro-production run.',
            ]
        );

        $order = Order::updateOrCreate(
            ['order_number' => 'LTJ-ORD-20260001'],
            [
                'user_id' => $creator->id,
                'order_type' => 'standard',
                'subtotal' => 240.00,
                'points_redeemed' => 200,
                'total_amount' => 238.00,
                'payment_status' => 'paid',
                'fulfillment_status' => 'shipped',
                'humanity_contribution_id' => 'LTJ-HUM-000101',
            ]
        );

        HumanityImpact::updateOrCreate(
            ['contribution_code' => 'LTJ-HUM-000101'],
            [
                'order_id' => $order->id,
                'user_id' => $creator->id,
                'donated_item_category' => 'Insulated Winter Outerwear',
                'territory' => 'East Africa',
                'partner_name' => 'Global Warmth Collective',
                'status' => 'verified',
                'verified_at' => now()->subDays(2),
            ]
        );

        HumanityImpact::updateOrCreate(
            ['contribution_code' => 'LTJ-HUM-000102'],
            [
                'order_id' => null,
                'user_id' => $creator->id,
                'donated_item_category' => 'Youth School Uniform Kit',
                'territory' => 'Southeast Asia',
                'partner_name' => 'Future Threads Foundation',
                'status' => 'distributed',
                'verified_at' => null,
            ]
        );

        WalletTransaction::firstOrCreate(
            ['user_id' => $creator->id, 'reason' => 'Welcome Creator Bonus'],
            [
                'wallet_type' => 'ltj_points',
                'type' => 'credit',
                'amount' => 5000,
                'reference_type' => 'system',
                'reference_id' => 1,
            ]
        );

        WalletTransaction::firstOrCreate(
            ['user_id' => $creator->id, 'reason' => 'Order LTJ-ORD-20260001 Redemption'],
            [
                'wallet_type' => 'ltj_points',
                'type' => 'debit',
                'amount' => 200,
                'reference_type' => Order::class,
                'reference_id' => $order->id,
            ]
        );

        WalletTransaction::firstOrCreate(
            ['user_id' => $creator->id, 'reason' => 'LTJ 365 Annual Tier Credit'],
            [
                'wallet_type' => 'ltj_365_credit',
                'type' => 'credit',
                'amount' => 120.00,
                'reference_type' => 'membership',
                'reference_id' => 1,
            ]
        );

        BargainOffer::firstOrCreate(
            ['product_id' => $products['LTJ-FAST-002']->id, 'user_id' => $creator->id],
            [
                'offered_price' => 265.00,
                'counter_price' => 280.00,
                'status' => 'countered',
                'expires_at' => now()->addHours(48),
            ]
        );

        Auction::firstOrCreate(
            ['product_id' => $products['LTJ-PRES-002']->id, 'title' => 'Archive Runway #01 — Legacy Crystal-Drape Gown'],
            [
                'starting_bid' => 2450.00,
                'reserve_price' => 3000.00,
                'current_bid' => 2850.00,
                'starts_at' => now()->subDays(1),
                'ends_at' => now()->addDays(5),
                'status' => 'active',
            ]
        );

        ExchangeListing::firstOrCreate(
            ['seller_id' => $creator->id, 'product_id' => $products['LTJ-FAST-001']->id],
            [
                'listing_type' => 'resale',
                'asking_price' => 185.00,
                'condition_grade' => 'mint',
                'description' => 'Worn once for runway preview. Complete with original LTJ dust bag.',
                'status' => 'active',
            ]
        );

        ProductPassport::updateOrCreate(
            ['qr_code' => 'LTJ-PASS-PRES-001-0001'],
            [
                'product_id' => $products['LTJ-PRES-001']->id,
                'order_id' => $order->id,
                'rfid_uid' => 'RFID-04A8F19C2B',
                'nfc_token' => 'NFC-LTJ-9F8E7D6C5B4A',
                'origin_country' => 'Italy',
                'designer_id' => $creator->id,
                'is_authentic' => true,
            ]
        );

        $this->call(CategorySeeder::class);

        $couponsSeed = [
            [
                'code' => 'BAG20',
                'title' => '20% OFF Handbags & Accessories',
                'subtitle' => 'Valid on curated bags, eyewear, and accessories',
                'badge_text' => '20% OFF',
                'discount_type' => 'percent',
                'discount_value' => 20.00,
                'min_order_amount' => null,
                'category_slug' => 'accessories',
                'first_order_only' => false,
                'accent_tone' => 'rose',
                'is_active' => true,
            ],
            [
                'code' => 'FREEDEL60',
                'title' => 'FREE DELIVERY',
                'subtitle' => 'On orders over $60 · Waives $6 standard shipping',
                'badge_text' => 'FREE DELIVERY',
                'discount_type' => 'free_delivery',
                'discount_value' => 6.00,
                'min_order_amount' => 60.00,
                'category_slug' => null,
                'first_order_only' => false,
                'accent_tone' => 'champagne',
                'is_active' => true,
            ],
            [
                'code' => 'WELCOME10',
                'title' => '$10 OFF First Order',
                'subtitle' => 'Welcome reward for first-time shoppers',
                'badge_text' => '$10 OFF',
                'discount_type' => 'flat',
                'discount_value' => 10.00,
                'min_order_amount' => 40.00,
                'category_slug' => null,
                'first_order_only' => true,
                'accent_tone' => 'emerald',
                'is_active' => true,
            ],
            [
                'code' => 'SHOES10',
                'title' => '$10 OFF Footwear',
                'subtitle' => 'Applicable to signature ankle boots and trainers',
                'badge_text' => '$10 OFF',
                'discount_type' => 'flat',
                'discount_value' => 10.00,
                'min_order_amount' => 50.00,
                'category_slug' => 'footwear',
                'first_order_only' => false,
                'accent_tone' => 'champagne',
                'is_active' => true,
            ],
        ];

        foreach ($couponsSeed as $couponData) {
            Coupon::updateOrCreate(['code' => $couponData['code']], $couponData);
        }

        $runwaySeed = [
            [
                'collection_id' => $every45->id,
                'product_id' => $products['LTJ-PRES-001']->id,
                'title' => 'The open back',
                'subtitle' => 'Clean white couture tailoring with a cut-out back.',
                'media_url' => 'look://open-back',
                'media_type' => 'image',
                'category_tag' => 'clothes',
                'sort_order' => 1,
                'is_active' => true,
                'hotspots' => [
                    ['zone' => 'glasses', 'label' => 'Glasses', 'x' => 50, 'y' => 18, 'sku' => 'LTJ-FAST-005'],
                    ['zone' => 'clothes', 'label' => 'Clothes', 'x' => 46, 'y' => 38, 'sku' => 'LTJ-PRES-001'],
                    ['zone' => 'bags', 'label' => 'Bags', 'x' => 64, 'y' => 54, 'sku' => 'LTJ-FAST-006'],
                    ['zone' => 'pants', 'label' => 'Pants', 'x' => 48, 'y' => 70, 'sku' => 'LTJ-FAST-004'],
                    ['zone' => 'shoes', 'label' => 'Shoes', 'x' => 50, 'y' => 90, 'sku' => 'LTJ-FAST-007'],
                ],
            ],
            [
                'collection_id' => $every45->id,
                'product_id' => $products['LTJ-FAST-001']->id,
                'title' => 'Silver night walk',
                'subtitle' => 'Sculpted outerwear silhouette calibrated for runway club lights.',
                'media_url' => 'look://silver-night',
                'media_type' => 'image',
                'category_tag' => 'pants',
                'sort_order' => 2,
                'is_active' => true,
                'hotspots' => null,
            ],
            [
                'collection_id' => $prestige->id,
                'product_id' => $products['LTJ-PRES-002']->id,
                'title' => 'Crystal veil',
                'subtitle' => 'Hand-beaded sheer veil paired with velvet atelier tailoring.',
                'media_url' => 'look://crystal-veil',
                'media_type' => 'image',
                'category_tag' => 'couture',
                'sort_order' => 3,
                'is_active' => true,
                'hotspots' => null,
            ],
        ];

        foreach ($runwaySeed as $lookData) {
            RunwayLook::updateOrCreate(['title' => $lookData['title']], $lookData);
        }

        $reviewsSeed = [
            ['sku' => 'LTJ-PRES-001', 'user' => $creator, 'rating' => 5, 'title' => 'Unmatched crimson velvet structure', 'body' => 'The champagne hardware and NFC provenance card elevate every evening appearance.', 'verified' => true],
            ['sku' => 'LTJ-FAST-001', 'user' => $creator, 'rating' => 5, 'title' => 'Crisp satin-weave drape', 'body' => 'Custom sleeve patch came out razor sharp and delivered right on schedule.', 'verified' => true],
            ['sku' => 'LTJ-FAST-005', 'user' => $admin, 'rating' => 5, 'title' => 'Weightless amber tint clarity', 'body' => 'Everyday statement frames that frame any blazer look effortlessly.', 'verified' => true],
            ['sku' => 'LTJ-FAST-006', 'user' => $creator, 'rating' => 5, 'title' => 'Architectural daily carryall', 'body' => 'Fits essentials cleanly while keeping a structured runway shape.', 'verified' => true],
            ['sku' => 'LTJ-FAST-007', 'user' => $admin, 'rating' => 5, 'title' => 'Sculpted comfort all evening', 'body' => 'Soft lambskin lining makes the square-toe silhouette wearable for hours.', 'verified' => true],
        ];

        foreach ($reviewsSeed as $rev) {
            if (isset($products[$rev['sku']])) {
                ProductReview::updateOrCreate(
                    ['product_id' => $products[$rev['sku']]->id, 'user_id' => $rev['user']->id],
                    [
                        'rating' => $rev['rating'],
                        'title' => $rev['title'],
                        'body' => $rev['body'],
                        'is_verified_purchase' => $rev['verified'],
                    ]
                );
            }
        }

        UserAddress::updateOrCreate(
            ['user_id' => $creator->id, 'label' => 'HOME'],
            [
                'recipient_name' => $creator->name,
                'phone' => $creator->phone,
                'address_line_1' => '12 Atelier Mercer Street, Apt 4B',
                'city' => 'New York',
                'postal_code' => '10013',
                'country' => 'United States',
                'is_default' => true,
            ]
        );

        UserAddress::updateOrCreate(
            ['user_id' => $creator->id, 'label' => 'WORK'],
            [
                'recipient_name' => $creator->name,
                'phone' => $creator->phone,
                'address_line_1' => 'Floor 3, 45 Madison Design Exchange',
                'city' => 'New York',
                'postal_code' => '10010',
                'country' => 'United States',
                'is_default' => false,
            ]
        );

        Wishlist::firstOrCreate([
            'user_id' => $creator->id,
            'product_id' => $products['LTJ-FAST-005']->id,
        ]);

        $this->call([
            HumanityGovernanceSeeder::class,
            RealisticStorefrontSeeder::class,
        ]);
    }
}
