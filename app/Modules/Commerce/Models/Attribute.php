<?php

namespace App\Modules\Commerce\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Something a product can vary by, such as Shoe Size, Volume or Color.
 */
class Attribute extends Model
{
    public const INPUT_TYPES = ['text' => 'Text (size, volume, material)', 'color' => 'Color swatch'];

    protected $fillable = ['name', 'input_type', 'sort_order', 'status'];

    public function values(): HasMany
    {
        return $this->hasMany(AttributeValue::class)->orderBy('sort_order')->orderBy('id');
    }

    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(Category::class);
    }
}
