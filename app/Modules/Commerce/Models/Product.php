<?php

namespace App\Modules\Commerce\Models;

use App\Modules\CommercialEngines\Models\Auction;
use App\Modules\CommercialEngines\Models\BargainOffer;
use App\Modules\Creators\Models\CommunityDesign;
use App\Modules\Exchange\Models\ExchangeListing;
use App\Modules\Passport\Models\ProductPassport;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    public const GENDERS = ['women' => 'Women', 'men' => 'Men', 'unisex' => 'Unisex', 'kids' => 'Kids'];

    public const FITS = ['slim' => 'Slim', 'regular' => 'Regular', 'relaxed' => 'Relaxed', 'oversized' => 'Oversized'];

    protected $fillable = [
        'collection_id',
        'category_id',
        'brand_id',
        'sku',
        'name',
        'slug',
        'description',
        'image_url',
        'tier',
        'gender',
        'fit',
        'fabric',
        'care_instructions',
        'country_of_origin',
        'model_info',
        'size_chart_path',
        'base_price',
        'min_bargain_price',
        'auto_accept_bargain_price',
        'is_customizable',
        'is_exchangeable',
        'exchange_credit_pct',
        'brand_locked_config',
        'customizable_zones_config',
        'stock_qty',
        'status',
        'unit',
        'min_qty',
        'barcode',
        'tags',
        'thumbnail_path',
        'gallery',
        'color_images',
        'video_url',
        'discount',
        'discount_type',
        'discount_starts_at',
        'discount_ends_at',
        'low_stock_qty',
        'stock_visibility',
        'is_featured',
        'is_refundable',
        'cash_on_delivery',
        'shipping_type',
        'flat_shipping_cost',
        'est_shipping_days',
        'warranty_note',
        'meta_title',
        'meta_description',
    ];

    protected $appends = ['final_price', 'thumbnail_url', 'gallery_urls', 'size_chart_url', 'color_image_urls'];

    protected function casts(): array
    {
        return [
            'base_price' => 'decimal:2',
            'min_bargain_price' => 'decimal:2',
            'auto_accept_bargain_price' => 'decimal:2',
            'is_customizable' => 'boolean',
            'is_exchangeable' => 'boolean',
            'exchange_credit_pct' => 'integer',
            'brand_locked_config' => 'array',
            'customizable_zones_config' => 'array',
            'stock_qty' => 'integer',
            'tags' => 'array',
            'gallery' => 'array',
            'color_images' => 'array',
            'discount' => 'decimal:2',
            'discount_starts_at' => 'datetime',
            'discount_ends_at' => 'datetime',
            'is_featured' => 'boolean',
            'is_refundable' => 'boolean',
            'cash_on_delivery' => 'boolean',
            'flat_shipping_cost' => 'decimal:2',
        ];
    }

    public function hasActiveDiscount(): bool
    {
        if ((float) $this->discount <= 0) {
            return false;
        }

        return ($this->discount_starts_at === null || $this->discount_starts_at->isPast())
            && ($this->discount_ends_at === null || $this->discount_ends_at->isFuture());
    }

    public function getFinalPriceAttribute(): float
    {
        $base = (float) $this->base_price;

        if (! $this->hasActiveDiscount()) {
            return $base;
        }

        $off = $this->discount_type === 'flat'
            ? (float) $this->discount
            : $base * min(100.0, (float) $this->discount) / 100;

        return round(max(0.0, $base - $off), 2);
    }

    public function getThumbnailUrlAttribute(): ?string
    {
        if ($this->thumbnail_path) {
            return asset('storage/'.$this->thumbnail_path);
        }

        return $this->image_url;
    }

    /**
     * @return list<string>
     */
    public function getGalleryUrlsAttribute(): array
    {
        return collect($this->gallery ?? [])->map(fn (string $path): string => asset('storage/'.$path))->all();
    }

    public function getSizeChartUrlAttribute(): ?string
    {
        return $this->size_chart_path ? asset('storage/'.$this->size_chart_path) : null;
    }

    /**
     * @return array<int, string> Image URL keyed by color attribute value ID.
     */
    public function getColorImageUrlsAttribute(): array
    {
        return array_map(fn (string $path): string => asset('storage/'.$path), $this->color_images ?? []);
    }

    /**
     * Every file on the public disk that this product points at.
     *
     * @return list<string>
     */
    public function mediaPaths(): array
    {
        return array_values(array_unique(array_filter([
            $this->thumbnail_path,
            $this->size_chart_path,
            ...($this->gallery ?? []),
            ...array_values($this->color_images ?? []),
        ])));
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class);
    }

    public function collection(): BelongsTo
    {
        return $this->belongsTo(Collection::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    public function communityDesigns(): HasMany
    {
        return $this->hasMany(CommunityDesign::class, 'base_product_id');
    }

    public function bargainOffers(): HasMany
    {
        return $this->hasMany(BargainOffer::class);
    }

    public function auctions(): HasMany
    {
        return $this->hasMany(Auction::class);
    }

    public function exchangeListings(): HasMany
    {
        return $this->hasMany(ExchangeListing::class);
    }

    public function passports(): HasMany
    {
        return $this->hasMany(ProductPassport::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(ProductReview::class);
    }

    public function wishlists(): HasMany
    {
        return $this->hasMany(Wishlist::class);
    }
}
