<?php

namespace App\Modules\Commerce\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class ProductVariant extends Model
{
    protected $fillable = ['product_id', 'combination_key', 'sku', 'price_adjustment', 'stock_qty'];

    protected function casts(): array
    {
        return [
            'price_adjustment' => 'decimal:2',
            'stock_qty' => 'integer',
        ];
    }

    /**
     * Identifies a set of attribute values regardless of their order.
     *
     * @param  array<int, int|string>  $valueIds
     */
    public static function combinationKey(array $valueIds): string
    {
        $ids = array_unique(array_map('intval', $valueIds));
        sort($ids);

        return implode('-', $ids);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function values(): BelongsToMany
    {
        return $this->belongsToMany(AttributeValue::class);
    }

    /**
     * The chosen values in display order. Load `values.attribute` first when listing many variants.
     *
     * @return list<array{attribute_id: int, name: string, type: string, value_id: int, value: string, hex: ?string}>
     */
    public function options(): array
    {
        return $this->values
            ->sortBy([['attribute.sort_order', 'asc'], ['attribute_id', 'asc']])
            ->map(fn (AttributeValue $value): array => [
                'attribute_id' => $value->attribute_id,
                'name' => $value->attribute->name,
                'type' => $value->attribute->input_type,
                'value_id' => $value->id,
                'value' => $value->value,
                'hex' => $value->hex_code,
            ])
            ->values()
            ->all();
    }
}
