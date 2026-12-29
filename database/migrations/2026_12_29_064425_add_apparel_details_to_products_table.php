<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->string('gender', 16)->nullable()->index()->after('tier');
            $table->string('fit', 16)->nullable()->after('gender');
            $table->string('fabric')->nullable()->after('fit');
            $table->text('care_instructions')->nullable()->after('fabric');
            $table->string('country_of_origin', 100)->nullable()->after('care_instructions');
            $table->string('model_info')->nullable()->after('country_of_origin');
            $table->string('size_chart_path')->nullable()->after('gallery');
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->dropIndex(['gender']);
            $table->dropColumn(['gender', 'fit', 'fabric', 'care_instructions', 'country_of_origin', 'model_info', 'size_chart_path']);
        });
    }
};
