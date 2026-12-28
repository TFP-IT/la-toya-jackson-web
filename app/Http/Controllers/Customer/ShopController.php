<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Modules\Commerce\Models\Category;
use App\Modules\Commerce\Models\Collection;
use App\Modules\Commerce\Models\Coupon;
use App\Modules\Commerce\Models\Product;
use App\Modules\CommercialEngines\Models\BargainOffer;
use App\Modules\CommercialEngines\Services\BargainPricingService;
use App\Modules\Exchange\Models\ExchangeListing;
use App\Modules\Exchange\Services\ExchangeService;
use App\Modules\Experience\Models\RunwayLook;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ShopController extends Controller
{
    public function __construct(
        public BargainPricingService $pricing,
        public ExchangeService $exchangeService,
    ) {}

    public function index(Request $request): Response
    {
        $tier = $request->query('tier');
        $search = trim((string) $request->query('q', ''));
        $categoryFilter = strtolower(trim((string) $request->query('category', '')));
        $onlyBargain = $request->boolean('bargain');
        $onlyCustomizable = $request->boolean('customizable');
        $onlyWishlist = $request->boolean('wishlist');

        $wishlistIds = $request->user()
            ? $request->user()->wishlists()->pluck('product_id')->all()
            : [];

        $products = Product::with([
            'collection',
            'category.parent',
            'variants.size',
            'variants.color',
        ])
            ->withAvg('reviews', 'rating')
            ->withCount([
                'reviews',
                'exchangeListings as active_exchange_count' => fn ($query) => $query
                    ->where('status', ExchangeListing::STATUS_ACTIVE)
                    ->where('listing_type', '!=', 'order_exchange'),
            ])
            ->where('status', 'active')
            ->when(in_array($tier, ['fast', 'prestige'], true), function ($query) use ($tier): void {
                $query->where('tier', $tier);
            })
            ->when($search !== '', function ($query) use ($search): void {
                $like = '%'.$search.'%';
                $query->where(function ($sub) use ($like): void {
                    $sub->where('name', 'like', $like)
                        ->orWhere('sku', 'like', $like)
                        ->orWhere('description', 'like', $like)
                        ->orWhereHas('collection', fn ($c) => $c->where('name', 'like', $like))
                        ->orWhereHas('category', fn ($c) => $c->where('name', 'like', $like));
                });
            })
            ->when($categoryFilter !== '' && $categoryFilter !== 'all', function ($query) use ($categoryFilter): void {
                $zoneSynonyms = match ($categoryFilter) {
                    'glasses', 'eyewear' => ['glasses', 'eyewear', 'sunglass', 'accessories'],
                    'clothes', 'outerwear', 'tops' => ['outerwear', 'bombers', 'trench-coats', 'blazers', 'hoodies', 'tops', 'shirts', 't-shirts', 'knitwear', 'couture', 'gowns', 'evening-wear'],
                    'bags', 'accessories' => ['bags', 'tote', 'handbag', 'accessories', 'scarves', 'caps'],
                    'pants', 'bottoms' => ['bottoms', 'trousers', 'denim', 'shorts', 'pants'],
                    'shoes', 'footwear' => ['shoes', 'footwear', 'boots', 'sneakers'],
                    default => [$categoryFilter],
                };

                $query->where(function ($sub) use ($categoryFilter, $zoneSynonyms): void {
                    $sub->whereHas('category', function ($cat) use ($categoryFilter, $zoneSynonyms): void {
                        $cat->whereIn('slug', $zoneSynonyms)
                            ->orWhere('slug', $categoryFilter)
                            ->orWhere('name', 'like', '%'.$categoryFilter.'%')
                            ->orWhereHas('parent', fn ($p) => $p->whereIn('slug', $zoneSynonyms)->orWhere('slug', $categoryFilter));
                    });

                    foreach ($zoneSynonyms as $term) {
                        $sub->orWhere('name', 'like', '%'.$term.'%')
                            ->orWhere('description', 'like', '%'.$term.'%');
                    }
                });
            })
            ->when($onlyBargain, fn ($query) => $query->whereNotNull('min_bargain_price'))
            ->when($onlyCustomizable, fn ($query) => $query->where('is_customizable', true))
            ->when($onlyWishlist && count($wishlistIds) > 0, fn ($query) => $query->whereIn('id', $wishlistIds))
            ->when($onlyWishlist && count($wishlistIds) === 0, fn ($query) => $query->whereRaw('1 = 0'))
            ->orderByDesc('tier')
            ->orderBy('name')
            ->get()
            ->map(function (Product $product): array {
                return [
                    ...$product->toArray(),
                    'avg_rating' => $product->reviews_avg_rating !== null ? round((float) $product->reviews_avg_rating, 1) : 5.0,
                    'reviews_count' => (int) ($product->reviews_count ?? 0),
                    'bargain_floor_price' => $product->min_bargain_price ? $this->pricing->maxDiscountFloor($product) : null,
                    'is_exchangeable' => (bool) $product->is_exchangeable,
                    'exchange_credit_pct' => (int) ($product->exchange_credit_pct ?? 70),
                    'estimated_trade_in_credit' => $product->is_exchangeable
                        ? $this->exchangeService->calculateTradeInCredit($product, 'mint')
                        : null,
                    'active_exchange_count' => (int) ($product->active_exchange_count ?? 0),
                ];
            });

        $exchangeableProducts = Product::where('status', 'active')
            ->where('is_exchangeable', true)
            ->orderBy('name')
            ->get(['id', 'sku', 'name', 'base_price', 'exchange_credit_pct']);

        $userBargains = [];
        if ($request->user()) {
            $userBargains = BargainOffer::where('user_id', $request->user()->id)
                ->whereNull('redeemed_at')
                ->where('status', '!=', 'expired')
                ->where(function ($query): void {
                    $query->whereNull('expires_at')->orWhere('expires_at', '>', now());
                })
                ->latest()
                ->get()
                ->unique('product_id')
                ->keyBy('product_id')
                ->map(fn (BargainOffer $offer): array => [
                    'id' => $offer->id,
                    'status' => $offer->status,
                    'offered_price' => (float) $offer->offered_price,
                    'counter_price' => $offer->counter_price !== null ? (float) $offer->counter_price : null,
                    'effective_price' => $offer->effectivePrice(),
                    'attempts' => $offer->attempts,
                    'rejection_reason' => $offer->rejection_reason,
                    'is_redeemable' => $offer->isRedeemable(),
                ])
                ->all();
        }

        $lookShowcase = RunwayLook::with(['collection:id,name,slug', 'product:id,sku,name,slug,base_price'])
            ->where('is_active', true)
            ->whereNotNull('hotspots')
            ->orderBy('sort_order')
            ->first();

        $activeCoupons = Coupon::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->get()
            ->filter(fn (Coupon $coupon): bool => $coupon->isCurrentlyValid())
            ->values();

        $categories = Category::whereNull('parent_id')
            ->where('status', 'active')
            ->with(['children' => fn ($q) => $q->where('status', 'active')])
            ->orderBy('name')
            ->get(['id', 'parent_id', 'name', 'slug']);

        $itemListElements = $products->take(12)->values()->map(function (array $item, int $index): array {
            return [
                '@type' => 'ListItem',
                'position' => $index + 1,
                'item' => [
                    '@type' => 'Product',
                    'name' => $item['name'],
                    'sku' => $item['sku'],
                    'description' => $item['description'] ?: 'Limited-edition La Toya FAST silhouette.',
                    'brand' => [
                        '@type' => 'Brand',
                        'name' => 'La Toya FAST',
                    ],
                    'offers' => [
                        '@type' => 'Offer',
                        'priceCurrency' => 'USD',
                        'price' => number_format((float) $item['base_price'], 2, '.', ''),
                        'availability' => ((int) ($item['stock_qty'] ?? 0) > 0)
                            ? 'https://schema.org/InStock'
                            : 'https://schema.org/OutOfStock',
                        'url' => route('products.show', $item['slug']),
                    ],
                ],
            ];
        })->all();

        $request->attributes->set('ltj_seo_override', [
            'description' => match ($tier) {
                'prestige' => 'Explore numbered Italian-crafted NFC-authenticated Prestige couture editions by La Toya FAST.',
                'fast' => 'Explore limited-run FAST ready-to-wear silhouettes released every 45 days with Buy One, Give One impact.',
                default => 'Explore limited-run FAST ready-to-wear silhouettes and numbered NFC-authenticated Prestige couture pieces.',
            },
            'jsonLd' => [
                [
                    '@context' => 'https://schema.org',
                    '@type' => 'ItemList',
                    'name' => 'La Toya FAST Seasonal Catalog',
                    'numberOfItems' => count($itemListElements),
                    'itemListElement' => $itemListElements,
                ],
            ],
        ]);

        return Inertia::render('Shop', [
            'products' => $products,
            'collections' => Collection::where('status', 'active')->get(['id', 'name', 'slug', 'type']),
            'categories' => $categories,
            'lookShowcase' => $lookShowcase,
            'activeCoupons' => $activeCoupons,
            'activeTier' => $tier ?: 'all',
            'searchQuery' => $search,
            'activeCategory' => $categoryFilter ?: 'all',
            'onlyBargain' => $onlyBargain,
            'onlyCustomizable' => $onlyCustomizable,
            'onlyWishlist' => $onlyWishlist,
            'userBargains' => $userBargains,
            'exchangeableProducts' => $exchangeableProducts,
        ]);
    }
}
