<?php

namespace App\Modules\Commerce\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    protected $fillable = ['parent_id', 'name', 'slug', 'description', 'image_path', 'status'];

    public function parent(): BelongsTo
    {
        return $this->belongsTo(Category::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(Category::class, 'parent_id')->orderBy('name');
    }

    public function productAttributes(): BelongsToMany
    {
        return $this->belongsToMany(Attribute::class);
    }

    /**
     * A subcategory without its own attributes uses its parent's.
     *
     * @return list<int>
     */
    public function effectiveAttributeIds(): array
    {
        $ids = $this->productAttributes->modelKeys();

        if ($ids === [] && $this->parent) {
            $ids = $this->parent->productAttributes->modelKeys();
        }

        return $ids;
    }

    public function getImageUrlAttribute(): ?string
    {
        return $this->image_path ? asset('storage/'.$this->image_path) : null;
    }

    public function getFullNameAttribute(): string
    {
        return $this->parent ? $this->parent->name.' › '.$this->name : $this->name;
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }
}
