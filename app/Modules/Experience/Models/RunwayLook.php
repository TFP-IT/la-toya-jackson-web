<?php

namespace App\Modules\Experience\Models;

use App\Modules\Commerce\Models\Collection;
use App\Modules\Commerce\Models\Product;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RunwayLook extends Model
{
    protected $fillable = [
        'collection_id',
        'product_id',
        'title',
        'subtitle',
        'media_url',
        'media_type',
        'category_tag',
        'hotspots',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'hotspots' => 'array',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function collection(): BelongsTo
    {
        return $this->belongsTo(Collection::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
