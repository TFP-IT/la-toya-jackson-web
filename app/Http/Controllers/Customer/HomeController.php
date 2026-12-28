<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Modules\Commerce\Models\Collection;
use App\Modules\Commerce\Models\Coupon;
use App\Modules\Commerce\Models\Product;
use App\Modules\CommercialEngines\Models\Auction;
use App\Modules\Creators\Models\CommunityDesign;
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
            ->take(4)
            ->get();

        $featuredPrestige = Product::with(['collection', 'category'])
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->where('tier', 'prestige')
            ->where('status', 'active')
            ->take(2)
            ->get();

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
            ->take(6)
            ->get();

        if ($recommendedProducts->isEmpty()) {
            $recommendedProducts = $featuredFast;
        }

        return Inertia::render('Home', [
            'every45Drop' => $every45Drop,
            'featuredFast' => $featuredFast,
            'featuredPrestige' => $featuredPrestige,
            'recommendedProducts' => $recommendedProducts,
            'offerDeck' => $offerDeck,
            'runwayLooks' => $runwayLooks,
            'metrics' => [
                'humanityImpacts' => HumanityImpact::count(),
                'communityDesigns' => CommunityDesign::count(),
                'activeAuctions' => Auction::where('status', 'active')->count(),
            ],
        ]);
    }
}
