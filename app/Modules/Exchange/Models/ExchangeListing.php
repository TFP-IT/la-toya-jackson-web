<?php

namespace App\Modules\Exchange\Models;

use App\Models\User;
use App\Modules\Commerce\Models\Order;
use App\Modules\Commerce\Models\OrderItem;
use App\Modules\Commerce\Models\Product;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExchangeListing extends Model
{
    public const STATUS_ACTIVE = 'active';

    public const STATUS_PENDING_REVIEW = 'pending_review';

    public const STATUS_IN_ESCROW = 'in_escrow';

    public const STATUS_APPROVED = 'approved';

    public const STATUS_COMPLETED = 'completed';

    public const STATUS_REJECTED = 'rejected';

    public const STATUS_CANCELLED = 'cancelled';

    protected $fillable = [
        'seller_id',
        'counterparty_id',
        'product_id',
        'target_product_id',
        'offered_product_id',
        'order_id',
        'order_item_id',
        'settlement_order_id',
        'listing_type',
        'asking_price',
        'price_difference',
        'credit_amount',
        'condition_grade',
        'description',
        'exchange_reason',
        'admin_notes',
        'status',
        'settled_at',
    ];

    protected function casts(): array
    {
        return [
            'asking_price' => 'decimal:2',
            'price_difference' => 'decimal:2',
            'credit_amount' => 'decimal:2',
            'settled_at' => 'datetime',
        ];
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    public function counterparty(): BelongsTo
    {
        return $this->belongsTo(User::class, 'counterparty_id');
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function targetProduct(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'target_product_id');
    }

    public function offeredProduct(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'offered_product_id');
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function orderItem(): BelongsTo
    {
        return $this->belongsTo(OrderItem::class);
    }

    public function settlementOrder(): BelongsTo
    {
        return $this->belongsTo(Order::class, 'settlement_order_id');
    }
}
