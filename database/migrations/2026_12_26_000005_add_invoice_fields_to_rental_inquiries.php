<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('rental_inquiries', function (Blueprint $table) {
            $table->date('invoice_date')->nullable()->after('invoice_number');
            $table->date('due_date')->nullable()->after('invoice_date');
            $table->string('payment_status', 30)->default('unpaid')->after('status');
            $table->string('customer_address')->nullable()->after('customer_phone');
            $table->string('additional_fee_label', 120)->nullable()->after('discount_amount');
            $table->unsignedBigInteger('additional_fee_amount')->default(0)->after('additional_fee_label');
            $table->string('payment_method', 40)->default('Transfer Bank')->after('dp_amount');
            $table->string('bank_account', 120)->default('BCA 7940373152 a.n. ALAN PRATAMA PUTRA')->after('payment_method');
        });

        Schema::table('rental_inquiry_items', function (Blueprint $table) {
            $table->unsignedTinyInteger('discount_percent')->default(0)->after('quantity');
        });
    }

    public function down(): void
    {
        Schema::table('rental_inquiry_items', function (Blueprint $table) {
            $table->dropColumn('discount_percent');
        });

        Schema::table('rental_inquiries', function (Blueprint $table) {
            $table->dropColumn([
                'invoice_date',
                'due_date',
                'payment_status',
                'customer_address',
                'additional_fee_label',
                'additional_fee_amount',
                'payment_method',
                'bank_account',
            ]);
        });
    }
};
