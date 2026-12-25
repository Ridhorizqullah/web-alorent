<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('items', function (Blueprint $table) {
            $table->boolean('is_new')->default(false)->after('is_available');
            $table->unsignedTinyInteger('discount_percent')->nullable()->after('is_new');
        });

        Schema::table('rental_inquiries', function (Blueprint $table) {
            $table->string('invoice_number')->nullable()->unique()->after('inquiry_code');
            $table->unsignedBigInteger('discount_amount')->default(0)->after('estimated_total');
            $table->unsignedBigInteger('dp_amount')->default(0)->after('discount_amount');
            $table->text('invoice_notes')->nullable()->after('dp_amount');
        });

        Schema::create('promotions', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('subtitle')->nullable();
            $table->string('placement', 20)->default('both');
            $table->string('media_type', 20)->default('image');
            $table->string('media_path');
            $table->string('cta_label', 80)->nullable();
            $table->string('cta_url')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->date('starts_at')->nullable();
            $table->date('ends_at')->nullable();
            $table->timestamps();
        });

        Schema::create('item_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('item_id')->constrained('items')->cascadeOnDelete();
            $table->string('image_path');
            $table->string('caption')->nullable();
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('rental_schedules', function (Blueprint $table) {
            $table->id();
            $table->string('customer_name');
            $table->string('customer_phone', 30)->nullable();
            $table->string('item_summary');
            $table->date('start_date');
            $table->date('end_date');
            $table->text('notes')->nullable();
            $table->string('status', 30)->default('confirmed');
            $table->timestamps();
        });

        DB::table('categories')
            ->where('name', 'Comunication Support')
            ->update(['name' => 'Communication Support']);
    }

    public function down(): void
    {
        Schema::dropIfExists('rental_schedules');
        Schema::dropIfExists('item_images');
        Schema::dropIfExists('promotions');

        Schema::table('rental_inquiries', function (Blueprint $table) {
            $table->dropUnique(['invoice_number']);
            $table->dropColumn(['invoice_number', 'discount_amount', 'dp_amount', 'invoice_notes']);
        });

        Schema::table('items', function (Blueprint $table) {
            $table->dropColumn(['is_new', 'discount_percent']);
        });
    }
};
