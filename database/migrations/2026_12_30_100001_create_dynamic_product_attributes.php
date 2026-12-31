<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;

/**
 * Replaces the fixed sizes and colors tables with admin-defined attributes.
 * Existing sizes, colors and variants are carried over.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attributes', function (Blueprint $table): void {
            $table->id();
            $table->string('name', 60)->unique();
            $table->string('input_type', 10)->default('text');
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->string('status', 16)->default('active');
            $table->timestamps();
        });

        Schema::create('attribute_values', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('attribute_id')->constrained()->cascadeOnDelete();
            $table->string('value', 50);
            $table->string('hex_code', 7)->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->string('status', 16)->default('active');
            $table->timestamps();

            $table->unique(['attribute_id', 'value']);
        });

        Schema::create('attribute_category', function (Blueprint $table): void {
            $table->foreignId('attribute_id')->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->constrained()->cascadeOnDelete();
            $table->primary(['attribute_id', 'category_id']);
        });

        Schema::create('attribute_value_product_variant', function (Blueprint $table): void {
            $table->foreignId('product_variant_id')->constrained()->cascadeOnDelete();
            // A value that variants still use cannot be deleted.
            $table->foreignId('attribute_value_id')->constrained()->restrictOnDelete();
            $table->primary(['product_variant_id', 'attribute_value_id'], 'variant_value_primary');
        });

        Schema::table('product_variants', function (Blueprint $table): void {
            $table->string('combination_key', 191)->nullable()->after('product_id');
        });

        $this->copyExistingData();

        Schema::table('product_variants', function (Blueprint $table): void {
            // Added first: MySQL needs an index on product_id before the old one can go.
            $table->unique(['product_id', 'combination_key']);
        });

        Schema::table('product_variants', function (Blueprint $table): void {
            $table->dropForeign(['size_id']);
            $table->dropForeign(['color_id']);
            $table->dropUnique(['product_id', 'size_id', 'color_id']);
        });

        Schema::table('product_variants', function (Blueprint $table): void {
            $table->dropColumn(['size_id', 'color_id']);
        });

        Schema::drop('sizes');
        Schema::drop('colors');

        $this->movePermissions();
    }

    public function down(): void
    {
        throw new RuntimeException('This migration moves data and cannot be reversed. Restore the database from a backup.');
    }

    private function copyExistingData(): void
    {
        $now = now();
        $valueIds = ['size' => [], 'color' => []];
        $attributeIds = [];

        $sources = [
            'size' => ['table' => 'sizes', 'name' => 'Clothing Size', 'input_type' => 'text', 'sort_order' => 10],
            'color' => ['table' => 'colors', 'name' => 'Color', 'input_type' => 'color', 'sort_order' => 100],
        ];

        foreach ($sources as $key => $source) {
            $rows = DB::table($source['table'])->orderBy('id')->get();

            if ($rows->isEmpty()) {
                continue;
            }

            $attributeIds[] = $attributeId = DB::table('attributes')->insertGetId([
                'name' => $source['name'],
                'input_type' => $source['input_type'],
                'sort_order' => $source['sort_order'],
                'status' => 'active',
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            foreach ($rows as $row) {
                $valueIds[$key][$row->id] = DB::table('attribute_values')->insertGetId([
                    'attribute_id' => $attributeId,
                    'value' => $row->name,
                    'hex_code' => $row->hex_code ?? null,
                    'sort_order' => $row->sort_order ?? 0,
                    'status' => $row->status,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }

        $seen = [];
        foreach (DB::table('product_variants')->orderBy('id')->get() as $variant) {
            $ids = array_values(array_filter([
                $valueIds['size'][$variant->size_id] ?? null,
                $valueIds['color'][$variant->color_id] ?? null,
            ]));

            if ($ids === []) {
                continue;
            }

            DB::table('attribute_value_product_variant')->insert(array_map(
                fn (int $id): array => ['product_variant_id' => $variant->id, 'attribute_value_id' => $id],
                $ids,
            ));

            sort($ids);
            $combination = implode('-', $ids);

            if (! isset($seen[$variant->product_id][$combination])) {
                $seen[$variant->product_id][$combination] = true;
                DB::table('product_variants')->where('id', $variant->id)->update(['combination_key' => $combination]);
            }
        }

        foreach (DB::table('products')->whereNotNull('color_images')->get(['id', 'color_images']) as $product) {
            $images = [];
            foreach (json_decode($product->color_images, true) ?: [] as $colorId => $path) {
                if (isset($valueIds['color'][$colorId])) {
                    $images[$valueIds['color'][$colorId]] = $path;
                }
            }
            DB::table('products')->where('id', $product->id)->update(['color_images' => $images ? json_encode($images) : null]);
        }

        // Every category could use any size or color before, so top-level ones keep both.
        foreach (DB::table('categories')->whereNull('parent_id')->pluck('id') as $categoryId) {
            foreach ($attributeIds as $attributeId) {
                DB::table('attribute_category')->insert(['attribute_id' => $attributeId, 'category_id' => $categoryId]);
            }
        }
    }

    /**
     * Roles that could manage sizes or colors get the same rights on attributes.
     */
    private function movePermissions(): void
    {
        $old = Permission::where('name', 'like', 'sizes.%')->orWhere('name', 'like', 'colors.%')->with('roles')->get();

        foreach ($old as $permission) {
            $action = explode('.', $permission->name)[1];
            $new = Permission::firstOrCreate(
                ['name' => "attributes.$action", 'guard_name' => $permission->guard_name],
                ['module' => 'attributes', 'description' => ucfirst($action).' product attributes'],
            );
            $permission->roles->each(fn ($role) => $role->givePermissionTo($new));
        }

        $old->each->delete();
        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
};
