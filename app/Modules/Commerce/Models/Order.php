<?php

namespace App\Modules\Commerce\Models;

use App\Models\User;
use App\Modules\Exchange\Models\ExchangeListing;
use App\Modules\Humanity\Models\HumanityImpact;
use App\Modules\Passport\Models\ProductPassport;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Order extends Model
{
    protected $fillable = [
        'order_number',
        'user_id',
        'order_type',
        'subtotal',
        'discount_amount',
        'delivery_fee',
        'points_redeemed',
        'total_amount',
        'payment_status',
        'fulfillment_status',
        'humanity_contribution_id',
        'coupon_id',
        'delivery_mode',
        'preferred_delivery_date',
        'shipping_address_snapshot',
    ];

    protected function casts(): array
    {
        return [
            'subtotal' => 'decimal:2',
            'discount_amount' => 'decimal:2',
            'delivery_fee' => 'decimal:2',
            'points_redeemed' => 'integer',
            'total_amount' => 'decimal:2',
            'shipping_address_snapshot' => 'array',
        ];
    }

    public function coupon(): BelongsTo
    {
        return $this->belongsTo(Coupon::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function humanityImpact(): HasOne
    {
        return $this->hasOne(HumanityImpact::class);
    }

    public function passports(): HasMany
    {
        return $this->hasMany(ProductPassport::class);
    }

    public function exchangeListings(): HasMany
    {
        return $this->hasMany(ExchangeListing::class, 'order_id');
    }
}
