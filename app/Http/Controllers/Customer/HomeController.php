<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Modules\Commerce\Models\Category;
use App\Modules\Commerce\Models\Collection;
use App\Modules\Commerce\Models\Coupon;
use App\Modules\Commerce\Models\Product;
use App\Modules\CommercialEngines\Models\Auction;
use App\Modules\Creators\Models\CommunityDesign;
use App\Modules\Exchange\Models\ExchangeListing;
use App\Modules\Experience\Models\RunwayLook;
use App\Modules\Humanity\Models\HumanityImpact;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(Request $request): Response
    {
        $every45Drop = Collection::where('type', 'every_45')
            ->where('status', 'active')
            ->orderBy('launch_date')
            ->first();

        $featuredFast = Product::with(['collection', 'category'])
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->where('tier', 'fast')
            ->where('status', 'active')
            ->orderByDesc('is_featured')
            ->orderBy('id')
            ->take(8)
            ->get();

        $featuredPrestige = Product::with(['collection', 'category'])
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->where('tier', 'prestige')
            ->where('status', 'active')
            ->orderByDesc('is_featured')
            ->orderBy('id')
            ->take(2)
            ->get();

        $heroSlides = Product::with(['collection:id,name,slug', 'category:id,name,slug'])
            ->where('status', 'active')
            ->whereNotNull('thumbnail_path')
            ->orderByDesc('tier')
            ->orderByDesc('is_featured')
            ->orderBy('id')
            ->take(3)
            ->get();

        $categories = Category::query()
            ->whereHas('products', fn ($query) => $query->where('status', 'active'))
            ->withCount(['products as active_products_count' => fn ($query) => $query->where('status', 'active')])
            ->with(['products' => fn ($query) => $query->where('status', 'active')->whereNotNull('thumbnail_path')->orderByDesc('is_featured')->take(1)])
            ->orderByDesc('active_products_count')
            ->take(7)
            ->get()
            ->map(function (Category $category): array {
                $sampleProduct = $category->products->first();

                return [
                    'id' => $category->id,
                    'name' => $category->name,
                    'slug' => $category->slug,
                    'count' => (int) $category->active_products_count,
                    'thumbnail_url' => $sampleProduct?->thumbnail_url,
                ];
            })
            ->values()
            ->all();

        $couponOffers = Coupon::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->get()
            ->filter(fn (Coupon $coupon): bool => $coupon->isCurrentlyValid())
            ->map(fn (Coupon $coupon): array => [
                'id' => 'coupon-'.$coupon->id,
                'coupon_id' => $coupon->id,
                'code' => $coupon->code,
                'headline' => $coupon->badge_text ?: $coupon->title,
                'title' => $coupon->title,
                'subtitle' => $coupon->subtitle ?: 'Apply directly in your bag or catalog',
                'tone' => $coupon->accent_tone ?: 'champagne',
                'href' => $coupon->category_slug ? '/shop?category='.urlencode($coupon->category_slug) : '/shop',
            ])
            ->values()
            ->all();

        $offerDeck = array_values([
            ...array_slice($couponOffers, 0, 1),
            [
                'id' => 'impact-bogo',
                'coupon_id' => null,
                'code' => 'BOGO IMPACT',
                'headline' => 'BUY 1 · GIVE 1',
                'title' => 'Order-Matched Essential Apparel',
                'subtitle' => 'Every qualifying purchase funds one garment via audited partners',
                'tone' => 'emerald',
                'href' => '/humanity-wall',
            ],
            ...array_slice($couponOffers, 1),
        ]);

        $runwayLooks = RunwayLook::with(['collection:id,name,slug', 'product:id,sku,name,slug,base_price'])
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        $topDesigns = CommunityDesign::with([
            'user:id,name',
            'baseProduct:id,name,slug,thumbnail_path,image_url',
        ])
            ->whereIn('status', ['voting', 'approved', 'submitted'])
            ->orderByDesc('votes_count')
            ->take(3)
            ->get();

        $liveAuctions = Auction::with([
            'product:id,name,slug,thumbnail_path,image_url,tier',
        ])
            ->withCount('bids')
            ->where('status', 'active')
            ->orderBy('ends_at')
            ->take(3)
            ->get();

        $featuredExchanges = ExchangeListing::with([
            'product:id,name,slug,thumbnail_path,image_url',
        ])
            ->whereIn('status', [ExchangeListing::STATUS_ACTIVE, ExchangeListing::STATUS_APPROVED])
            ->orderByDesc('id')
            ->take(3)
            ->get();

        $preferredCategoryIds = [];
        if ($request->user()) {
            $preferredCategoryIds = Product::whereIn(
                'id',
                $request->user()->wishlists()->pluck('product_id')
            )->pluck('category_id')->filter()->unique()->values()->all();
        }

        $recommendedProducts = Product::with(['collection', 'category'])
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->where('status', 'active')
            ->when(count($preferredCategoryIds) > 0, fn ($query) => $query->whereIn('category_id', $preferredCategoryIds))
            ->orderByDesc('is_featured')
            ->orderByDesc('reviews_count')
            ->take(4)
            ->get();

        if ($recommendedProducts->isEmpty()) {
            $recommendedProducts = $featuredFast->take(4);
        }

        return Inertia::render('Home', [
            'every45Drop' => $every45Drop,
            'heroSlides' => $heroSlides,
            'categories' => $categories,
            'featuredFast' => $featuredFast,
            'featuredPrestige' => $featuredPrestige,
            'recommendedProducts' => $recommendedProducts,
            'offerDeck' => $offerDeck,
            'runwayLooks' => $runwayLooks,
            'topDesigns' => $topDesigns,
            'liveAuctions' => $liveAuctions,
            'featuredExchanges' => $featuredExchanges,
            'metrics' => [
                'humanityImpacts' => HumanityImpact::count(),
                'communityDesigns' => CommunityDesign::count(),
                'activeAuctions' => Auction::where('status', 'active')->count(),
                'exchangeCount' => ExchangeListing::whereIn('status', [
                    ExchangeListing::STATUS_ACTIVE,
                    ExchangeListing::STATUS_APPROVED,
                ])->count(),
                'productCount' => Product::where('status', 'active')->count(),
                'totalVotes' => (int) CommunityDesign::sum('votes_count'),
            ],
        ]);
    }
}
