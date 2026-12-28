<?php

namespace App\Modules\Commerce\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Size extends Model
{
    protected $fillable = ['name', 'sort_order', 'status'];

    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class);
    }
}
