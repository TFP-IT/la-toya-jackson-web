<?php

namespace Database\Seeders;

use App\Modules\Commerce\Models\Attribute;
use App\Modules\Commerce\Models\Category;
use App\Modules\Commerce\Models\Product;
use App\Modules\Commerce\Models\ProductVariant;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Attributes, the categories that use them, and one demo product per new product type.
 * Only creates what is missing, so admin edits survive a re-run.
 */
class AttributeSeeder extends Seeder
{
    public function run(): void
    {
        $attributes = $this->seedAttributes();
        $categories = $this->seedCategories($attributes);
        $this->seedDemoProducts($attributes, $categories);
    }

    /**
     * @return array<string, Attribute>
     */
    private function seedAttributes(): array
    {
        $definitions = [
            'Clothing Size' => ['text', 10, ['XS', 'S', 'M', 'L', 'XL', 'XXL']],
            'Shoe Size (EU)' => ['text', 20, ['39', '40', '41', '42', '43', '44', '45']],
            'Belt Size (inch)' => ['text', 30, ['30', '32', '34', '36', '38', '40']],
            'Volume' => ['text', 40, ['50 ml', '100 ml']],
            'Color' => ['color', 100, [
                'Obsidian' => '#111115',
                'Champagne' => '#E7C888',
                'Crimson' => '#B80B1E',
                'Ivory' => '#F5EFE6',
                'Blush Rose' => '#F2B8C6',
                'Sage Mint' => '#A7D7C5',
                'Slate Navy' => '#1E293B',
                'Espresso' => '#2E2118',
            ]],
        ];

        $attributes = [];
        foreach ($definitions as $name => [$type, $sortOrder, $values]) {
            $attribute = Attribute::firstOrCreate(['name' => $name], ['input_type' => $type, 'sort_order' => $sortOrder]);

            foreach (array_keys($values) as $position => $key) {
                $value = $type === 'color' ? $key : $values[$key];
                $attribute->values()->firstOrCreate(
                    ['value' => $value],
                    ['hex_code' => $type === 'color' ? $values[$key] : null, 'sort_order' => $position],
                );
            }

            $attributes[$name] = $attribute->load('values');
        }

        return $attributes;
    }

    /**
     * @param  array<string, Attribute>  $attributes
     * @return array<string, Category>
     */
    private function seedCategories(array $attributes): array
    {
        $apparel = ['Clothing Size', 'Color'];
        $tree = [
            'Outerwear' => [$apparel, []],
            'Bottoms' => [$apparel, []],
            'Tops' => [$apparel, []],
            'Couture' => [$apparel, []],
            'Footwear' => [['Shoe Size (EU)', 'Color'], ['Shoes' => []]],
            'Accessories' => [['Color'], ['Belts' => ['Belt Size (inch)', 'Color'], 'Shoe Care' => ['Volume', 'Color']]],
        ];

        $categories = [];
        foreach ($tree as $name => [$names, $children]) {
            $parent = Category::firstOrCreate(
                ['parent_id' => null, 'name' => $name],
                ['slug' => Str::slug($name), 'status' => 'active'],
            );
            $this->assignIfEmpty($parent, $attributes, $names);
            $categories[$name] = $parent;

            foreach ($children as $childName => $childNames) {
                $child = Category::firstOrCreate(
                    ['parent_id' => $parent->id, 'name' => $childName],
                    ['slug' => Str::slug($name.'-'.$childName), 'status' => 'active'],
                );
                $this->assignIfEmpty($child, $attributes, $childNames);
                $categories[$childName] = $child;
            }
        }

        return $categories;
    }

    /**
     * @param  array<string, Attribute>  $attributes
     * @param  list<string>  $names
     */
    private function assignIfEmpty(Category $category, array $attributes, array $names): void
    {
        if ($names !== [] && $category->productAttributes()->doesntExist()) {
            $category->productAttributes()->attach(array_map(fn (string $name): int => $attributes[$name]->id, $names));
        }
    }

    /**
     * @param  array<string, Attribute>  $attributes
     * @param  array<string, Category>  $categories
     */
    private function seedDemoProducts(array $attributes, array $categories): void
    {
        $demos = [
            ['LTJ-SHOE-001', 'Atelier Leather Derby', 'Shoes', 180, ['Shoe Size (EU)' => ['40', '41', '42', '43'], 'Color' => ['Obsidian', 'Espresso']]],
            ['LTJ-BELT-001', 'Signet Leather Belt', 'Belts', 65, ['Belt Size (inch)' => ['32', '34', '36'], 'Color' => ['Obsidian', 'Espresso']]],
            ['LTJ-CARE-001', 'Heritage Shoe Polish', 'Shoe Care', 12, ['Volume' => ['50 ml', '100 ml'], 'Color' => ['Obsidian', 'Espresso']]],
        ];

        foreach ($demos as [$sku, $name, $category, $price, $choices]) {
            $combinations = [[]];
            foreach ($choices as $attributeName => $wanted) {
                $values = $attributes[$attributeName]->values->whereIn('value', $wanted);
                $combinations = collect($combinations)->crossJoin($values)->map(fn (array $pair): array => [...$pair[0], $pair[1]])->all();
            }

            $product = Product::firstOrCreate(['sku' => $sku], [
                'name' => $name,
                'slug' => Str::slug($name),
                'description' => "{$name} from the LTJ accessories line.",
                'category_id' => $categories[$category]->id,
                'tier' => 'fast',
                'base_price' => $price,
                'stock_qty' => count($combinations) * 10,
                'status' => 'active',
            ]);

            if (! $product->wasRecentlyCreated) {
                continue;
            }

            foreach ($combinations as $values) {
                $ids = array_column($values, 'id');
                $product->variants()->create([
                    'combination_key' => ProductVariant::combinationKey($ids),
                    'sku' => Str::upper($sku.'-'.Str::slug(implode(' ', array_column($values, 'value')))),
                    'stock_qty' => 10,
                ])->values()->attach($ids);
            }
        }
    }
}
