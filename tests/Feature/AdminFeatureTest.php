<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Item;
use App\Models\RentalInquiry;
use App\Models\RentalSchedule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminFeatureTest extends TestCase
{
    use RefreshDatabase;

    private function adminUser(): User
    {
        return User::factory()->create([
            'role' => 'admin',
            'is_verified' => true,
        ]);
    }

    public function test_admin_can_update_invoice_and_recalculate_total(): void
    {
        $admin = $this->adminUser();
        $cat = Category::create(['name' => 'Kamera', 'slug' => 'kamera', 'sort_order' => 1]);
        $item = Item::create([
            'category_id' => $cat->id,
            'name' => 'Sony A6700',
            'slug' => 'sony-a6700',
            'unit' => 'Pcs',
            'daily_price' => 250000,
            'stock_qty' => 2,
            'is_available' => true,
        ]);

        $inquiry = RentalInquiry::create([
            'inquiry_code' => 'ALR-TEST-001',
            'customer_name' => 'Andi',
            'customer_phone' => '628123456789',
            'duration_days' => 1,
            'estimated_total' => 250000,
            'status' => 'confirmed',
        ]);

        $response = $this->actingAs($admin)->patch("/admin/inquiries/{$inquiry->id}/invoice", [
            'duration_days' => 3,
            'payment_status' => 'dp',
            'customer_name' => 'Andi Wijaya',
            'customer_phone' => '08123456789',
            'discount_amount' => 250000,
            'additional_fee_label' => 'Ongkir',
            'additional_fee_amount' => 50000,
            'dp_amount' => 200000,
            'payment_method' => 'Transfer Bank',
            'items' => [
                [
                    'item_id' => $item->id,
                    'item_name_snapshot' => 'Sony A6700',
                    'daily_price_snapshot' => 250000,
                    'quantity' => 1,
                    'discount_percent' => 0,
                ],
            ],
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('rental_inquiries', [
            'id' => $inquiry->id,
            'duration_days' => 3,
            'estimated_total' => 800000,
            'discount_amount' => 250000,
            'dp_amount' => 200000,
            'payment_status' => 'dp',
        ]);
    }

    public function test_admin_can_manage_manual_calendar_schedule(): void
    {
        $admin = $this->adminUser();

        $this->actingAs($admin)->post('/admin/schedules', [
            'customer_name' => 'Budi',
            'item_summary' => 'Sony A6700 x1',
            'start_date' => '2026-12-26',
            'end_date' => '2026-12-27',
        ])->assertRedirect();

        $schedule = RentalSchedule::firstOrFail();
        $this->assertSame('confirmed', $schedule->status);

        $this->actingAs($admin)->delete("/admin/schedules/{$schedule->id}")->assertRedirect();
        $this->assertDatabaseMissing('rental_schedules', ['id' => $schedule->id]);
    }

    public function test_analytics_only_counts_confirmed_and_completed_deals(): void
    {
        $admin = $this->adminUser();

        RentalInquiry::create([
            'inquiry_code' => 'ALR-PEND',
            'customer_name' => 'Pending User',
            'customer_phone' => '628111111111',
            'duration_days' => 2,
            'estimated_total' => 500000,
            'status' => 'pending',
        ]);

        RentalInquiry::create([
            'inquiry_code' => 'ALR-CONF',
            'customer_name' => 'Confirmed User',
            'customer_phone' => '628222222222',
            'duration_days' => 2,
            'estimated_total' => 300000,
            'discount_amount' => 50000,
            'status' => 'confirmed',
        ]);

        $this->actingAs($admin)
            ->get('/admin/analytics?range=all')
            ->assertStatus(200)
            ->assertInertia(fn ($page) => $page
                ->where('summary.total_deals', 1)
                ->where('summary.total_revenue', 250000)
                ->where('statusFunnel.pending', 1)
                ->where('statusFunnel.confirmed', 1)
            );
    }

    public function test_confirming_overlapping_inquiry_respects_stock_qty(): void
    {
        $admin = $this->adminUser();
        $cat = Category::create(['name' => 'Kamera', 'slug' => 'kamera', 'sort_order' => 1]);
        $item = Item::create([
            'category_id' => $cat->id,
            'name' => 'Sony FX3',
            'slug' => 'sony-fx3',
            'unit' => 'Pcs',
            'daily_price' => 500000,
            'stock_qty' => 1,
            'is_available' => true,
        ]);

        $first = RentalInquiry::create([
            'inquiry_code' => 'ALR-1',
            'customer_name' => 'User 1',
            'customer_phone' => '628111111111',
            'start_date' => '2026-12-26',
            'duration_days' => 2,
            'estimated_total' => 1000000,
            'status' => 'confirmed',
        ]);
        $first->items()->create([
            'item_id' => $item->id,
            'item_name_snapshot' => $item->name,
            'daily_price_snapshot' => 500000,
            'quantity' => 1,
            'subtotal' => 1000000,
        ]);

        $second = RentalInquiry::create([
            'inquiry_code' => 'ALR-2',
            'customer_name' => 'User 2',
            'customer_phone' => '628222222222',
            'start_date' => '2026-12-27',
            'duration_days' => 1,
            'estimated_total' => 500000,
            'status' => 'pending',
        ]);
        $second->items()->create([
            'item_id' => $item->id,
            'item_name_snapshot' => $item->name,
            'daily_price_snapshot' => 500000,
            'quantity' => 1,
            'subtotal' => 500000,
        ]);

        $this->actingAs($admin)
            ->patch("/admin/inquiries/{$second->id}/status", ['status' => 'confirmed'])
            ->assertSessionHasErrors('status');

        // Non-overlapping date succeeds
        $third = RentalInquiry::create([
            'inquiry_code' => 'ALR-3',
            'customer_name' => 'User 3',
            'customer_phone' => '628333333333',
            'start_date' => '2026-12-28',
            'duration_days' => 1,
            'estimated_total' => 500000,
            'status' => 'pending',
        ]);
        $third->items()->create([
            'item_id' => $item->id,
            'item_name_snapshot' => $item->name,
            'daily_price_snapshot' => 500000,
            'quantity' => 1,
            'subtotal' => 500000,
        ]);

        $this->actingAs($admin)
            ->patch("/admin/inquiries/{$third->id}/status", ['status' => 'confirmed'])
            ->assertSessionHasNoErrors();
    }
}
