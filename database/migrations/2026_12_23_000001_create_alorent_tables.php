<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->cascadeOnDelete();
            $table->string('item_code')->nullable()->index();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('unit', 32)->default('Pcs');
            $table->text('description')->nullable();
            $table->text('specifications')->nullable();
            $table->unsignedBigInteger('daily_price');
            $table->unsignedInteger('stock_qty')->default(1);
            $table->boolean('is_available')->default(true);
            $table->string('image_path')->nullable();
            $table->timestamps();
        });

        Schema::create('rental_inquiries', function (Blueprint $table) {
            $table->id();
            $table->string('inquiry_code')->unique();
            $table->string('customer_name');
            $table->string('customer_phone', 32);
            $table->date('start_date')->nullable();
            $table->unsignedInteger('duration_days');
            $table->text('notes')->nullable();
            $table->unsignedBigInteger('estimated_total');
            $table->string('status', 32)->default('pending');
            $table->timestamps();
        });

        Schema::create('rental_inquiry_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rental_inquiry_id')->constrained()->cascadeOnDelete();
            $table->foreignId('item_id')->nullable()->constrained()->nullOnDelete();
            $table->string('item_name_snapshot');
            $table->unsignedBigInteger('daily_price_snapshot');
            $table->unsignedInteger('quantity');
            $table->unsignedBigInteger('subtotal');
        });

        Schema::create('settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->text('value')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rental_inquiry_items');
        Schema::dropIfExists('rental_inquiries');
        Schema::dropIfExists('items');
        Schema::dropIfExists('categories');
        Schema::dropIfExists('settings');
    }
};
