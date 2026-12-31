<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Modules\Commerce\Models\Coupon;
use App\Modules\Commerce\Models\Product;
use App\Modules\Commerce\Models\ProductVariant;
use App\Modules\CommercialEngines\Services\BargainPricingService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function __construct(public BargainPricingService $pricing) {}

    public function show(Request $request, Product $product): Response
    {
        abort_if($product->status !== 'active', 404);

        $product->load([
            'collection:id,name,slug,type',
            'category.parent:id,name,slug',
            'variants.values.attribute',
            'reviews' => fn ($query) => $query->with('user:id,name,membership_tier')->latest()->take(20),
        ]);

        $reviewsCount = $product->reviews->count();
        $avgRating = $reviewsCount > 0 ? round((float) $product->reviews->avg('rating'), 1) : 5.0;

        $clippedCouponIds = $request->user()
            ? $request->user()->clippedCoupons()->pluck('coupons.id')->all()
            : [];

        $availableCoupons = Coupon::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->get()
            ->filter(fn (Coupon $coupon): bool => $coupon->isCurrentlyValid())
            ->map(fn (Coupon $coupon): array => [
                'id' => $coupon->id,
                'code' => $coupon->code,
                'title' => $coupon->title,
                'subtitle' => $coupon->subtitle,
                'badge_text' => $coupon->badge_text,
                'discount_type' => $coupon->discount_type,
                'discount_value' => (float) $coupon->discount_value,
                'min_order_amount' => $coupon->min_order_amount !== null ? (float) $coupon->min_order_amount : null,
                'accent_tone' => $coupon->accent_tone,
                'is_clipped' => in_array($coupon->id, $clippedCouponIds, true),
            ])
            ->values();

        $relatedProducts = Product::query()
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->where('status', 'active')
            ->where('id', '!=', $product->id)
            ->where(function ($query) use ($product): void {
                if ($product->category_id) {
                    $query->where('category_id', $product->category_id)->orWhere('tier', $product->tier);
                } else {
                    $query->where('tier', $product->tier);
                }
            })
            ->take(4)
            ->get();

        $productSchema = [
            '@context' => 'https://schema.org',
            '@type' => 'Product',
            'name' => $product->name,
            'sku' => $product->sku,
            'description' => $product->meta_description ?: ($product->description ?: 'Limited-edition La Toya Jackson silhouette.'),
            'brand' => [
                '@type' => 'Brand',
                'name' => 'La Toya Jackson',
            ],
            'offers' => [
                '@type' => 'Offer',
                'priceCurrency' => 'USD',
                'price' => number_format((float) $product->final_price, 2, '.', ''),
                'availability' => $product->stock_qty > 0
                    ? 'https://schema.org/InStock'
                    : 'https://schema.org/OutOfStock',
                'url' => route('products.show', $product->slug),
            ],
        ];

        if ($reviewsCount > 0) {
            $productSchema['aggregateRating'] = [
                '@type' => 'AggregateRating',
                'ratingValue' => (string) $avgRating,
                'reviewCount' => (string) $reviewsCount,
            ];
        }

        $request->attributes->set('ltj_seo_override', [
            'title' => ($product->meta_title ?: $product->name).' · La Toya Jackson',
            'description' => $product->meta_description ?: ($product->description ?: "Shop {$product->name} from The Fashion Democracy."),
            'ogType' => 'product',
            'canonical' => route('products.show', $product->slug),
            'jsonLd' => [$productSchema],
        ]);

        return Inertia::render('ProductDetail', [
            'product' => [
                ...$product->toArray(),
                'variants' => $product->variants->map(fn (ProductVariant $variant): array => [
                    'id' => $variant->id,
                    'sku' => $variant->sku,
                    'price_adjustment' => $variant->price_adjustment,
                    'stock_qty' => $variant->stock_qty,
                    'options' => $variant->options(),
                ])->all(),
                'avg_rating' => $avgRating,
                'reviews_count' => $reviewsCount,
                'bargain_floor_price' => $product->min_bargain_price ? $this->pricing->maxDiscountFloor($product) : null,
            ],
            'availableCoupons' => $availableCoupons,
            'relatedProducts' => $relatedProducts,
        ]);
    }
}
