<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Item;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AlorentCatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_pages_render_successfully(): void
    {
        $cat = Category::create(['name' => 'Kamera', 'slug' => 'kamera', 'sort_order' => 1]);
        $item = Item::create([
            'category_id' => $cat->id,
            'item_code' => 'ALRINV002',
            'name' => 'Sony A6700 ILCE-6700',
            'slug' => 'sony-a6700-ilce-6700',
            'unit' => 'Pcs',
            'daily_price' => 250000,
            'stock_qty' => 2,
            'is_available' => true,
        ]);

        $this->get('/')->assertStatus(200);
        $this->get('/catalog')->assertStatus(200);
        $this->get("/items/{$item->slug}")->assertStatus(200);
        $this->get('/checkout')->assertStatus(200);
        $this->get('/syarat-sewa')->assertStatus(200);
        $this->get('/kontak-admin')->assertStatus(200);
    }

    public function test_inquiry_calculates_total_server_side_and_returns_whatsapp_url(): void
    {
        Setting::setValue('whatsapp_number', '081234567890');
        $cat = Category::create(['name' => 'Kamera', 'slug' => 'kamera', 'sort_order' => 1]);
        $item = Item::create([
            'category_id' => $cat->id,
            'item_code' => 'ALRINV002',
            'name' => 'Sony A6700 ILCE-6700',
            'slug' => 'sony-a6700-ilce-6700',
            'unit' => 'Pcs',
            'daily_price' => 250000,
            'stock_qty' => 2,
            'is_available' => true,
        ]);

        $response = $this->postJson('/inquiries', [
            'customer_name' => 'Budi Santoso',
            'customer_phone' => '085712345678',
            'duration_days' => 3,
            'notes' => 'Ambil pagi jam 09.00',
            'items' => [
                ['item_id' => $item->id, 'quantity' => 2],
            ],
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.estimated_total', 1500000);

        $waUrl = $response->json('data.whatsapp_url');
        $this->assertStringStartsWith('https://wa.me/6281234567890?text=', $waUrl);
        $this->assertStringContainsString('Sony%20A6700', $waUrl);
        $this->assertStringContainsString('3%20hari', $waUrl);

        $this->assertDatabaseHas('rental_inquiries', [
            'customer_name' => 'Budi Santoso',
            'duration_days' => 3,
            'estimated_total' => 1500000,
        ]);
    }

    public function test_inquiry_rejects_unavailable_or_over_stock_items(): void
    {
        $cat = Category::create(['name' => 'Rig', 'slug' => 'rig', 'sort_order' => 1]);
        $unavailable = Item::create([
            'category_id' => $cat->id,
            'name' => 'DJI RS 4 Basic',
            'slug' => 'dji-rs-4-basic',
            'unit' => 'Set',
            'daily_price' => 275000,
            'stock_qty' => 1,
            'is_available' => false,
        ]);

        $this->postJson('/inquiries', [
            'customer_name' => 'Raka',
            'customer_phone' => '0812000000',
            'duration_days' => 2,
            'items' => [['item_id' => $unavailable->id, 'quantity' => 1]],
        ])->assertStatus(422);

        $limited = Item::create([
            'category_id' => $cat->id,
            'name' => 'Sony 18-105mm',
            'slug' => 'sony-18-105mm',
            'unit' => 'Pcs',
            'daily_price' => 70000,
            'stock_qty' => 1,
            'is_available' => true,
        ]);

        $this->postJson('/inquiries', [
            'customer_name' => 'Raka',
            'customer_phone' => '0812000000',
            'duration_days' => 2,
            'items' => [['item_id' => $limited->id, 'quantity' => 2]],
        ])->assertStatus(422);
    }

    public function test_admin_panel_requires_auth_and_can_toggle_item(): void
    {
        $this->get('/admin')->assertRedirect('/login');

        $admin = User::factory()->create(['role' => 'admin']);
        $cat = Category::create(['name' => 'Kamera', 'slug' => 'kamera', 'sort_order' => 1]);
        $item = Item::create([
            'category_id' => $cat->id,
            'name' => 'Sony A6500',
            'slug' => 'sony-a6500',
            'unit' => 'Pcs',
            'daily_price' => 170000,
            'stock_qty' => 1,
            'is_available' => true,
        ]);

        $this->actingAs($admin)
            ->get('/admin')
            ->assertOk();

        $this->actingAs($admin)
            ->get('/admin/inquiries')
            ->assertOk();

        $this->actingAs($admin)
            ->get('/admin/settings')
            ->assertOk();

        $this->actingAs($admin)
            ->patch("/admin/items/{$item->id}/toggle")
            ->assertRedirect();

        $this->assertFalse($item->fresh()->is_available);
    }

    public function test_inquiry_rejects_duplicate_item_ids_and_non_digit_phone(): void
    {
        $cat = Category::create(['name' => 'Kamera', 'slug' => 'kamera', 'sort_order' => 1]);
        $item = Item::create([
            'category_id' => $cat->id,
            'name' => 'Sony A7 IV',
            'slug' => 'sony-a7-iv',
            'unit' => 'Pcs',
            'daily_price' => 350000,
            'stock_qty' => 2,
            'is_available' => true,
        ]);

        $this->postJson('/inquiries', [
            'customer_name' => 'Raka',
            'customer_phone' => '08123456789',
            'duration_days' => 1,
            'items' => [
                ['item_id' => $item->id, 'quantity' => 2],
                ['item_id' => $item->id, 'quantity' => 2],
            ],
        ])->assertStatus(422);

        $this->postJson('/inquiries', [
            'customer_name' => 'Raka',
            'customer_phone' => '--------',
            'duration_days' => 1,
            'items' => [['item_id' => $item->id, 'quantity' => 1]],
        ])->assertStatus(422);
    }

    public function test_login_is_throttled_and_security_headers_are_present(): void
    {
        $this->get('/')
            ->assertHeader('X-Frame-Options', 'SAMEORIGIN')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

        for ($i = 0; $i < 5; $i++) {
            $this->post('/login', ['email' => 'admin@example.com', 'password' => 'wrong'])
                ->assertStatus(302);
        }

        $this->post('/login', ['email' => 'admin@example.com', 'password' => 'wrong'])
            ->assertStatus(429);
    }

    public function test_portal_auth_routes_and_authenticated_guard(): void
    {
        $this->get('/portal/login')->assertStatus(200);
        $this->get('/portal/register')->assertStatus(200);
        $this->get('/portal/forgot-password')->assertStatus(200);

        $customer = User::factory()->create(['role' => 'customer']);

        $this->actingAs($customer)->get('/portal/login')->assertRedirect();
        $this->actingAs($customer)->get('/portal/register')->assertRedirect();
        $this->actingAs($customer)->get('/admin')->assertStatus(403);
    }

    public function test_multi_item_calculator_math_and_whatsapp_payload_formatting(): void
    {
        Setting::setValue('whatsapp_number', '+62 813-9498-943');
        $cat = Category::create(['name' => 'Kamera', 'slug' => 'kamera', 'sort_order' => 1]);
        $cam = Item::create([
            'category_id' => $cat->id,
            'name' => 'Sony A6700',
            'slug' => 'sony-a6700',
            'unit' => 'Pcs',
            'daily_price' => 250000,
            'stock_qty' => 3,
            'is_available' => true,
        ]);
        $lens = Item::create([
            'category_id' => $cat->id,
            'name' => 'Sigma 18-50mm',
            'slug' => 'sigma-18-50mm',
            'unit' => 'Pcs',
            'daily_price' => 100000,
            'stock_qty' => 2,
            'is_available' => true,
        ]);

        $response = $this->postJson('/inquiries', [
            'customer_name' => 'Andi Wijaya',
            'customer_phone' => '081234567890',
            'duration_days' => 3,
            'notes' => 'Pickup jam 10',
            'items' => [
                ['item_id' => $cam->id, 'quantity' => 2],
                ['item_id' => $lens->id, 'quantity' => 1],
            ],
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.estimated_total', 1800000);

        $waUrl = $response->json('data.whatsapp_url');
        $this->assertStringStartsWith('https://wa.me/628139498943?text=', $waUrl);
        $this->assertStringNotContainsString(' ', $waUrl);
        $this->assertStringContainsString('Sony%20A6700', $waUrl);
        $this->assertStringContainsString('Sigma%2018-50mm', $waUrl);
        $this->assertStringContainsString('1.800.000', $waUrl);
    }

    public function test_admin_settings_rejects_non_digit_whatsapp_number(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->post('/admin/settings', [
                'whatsapp_number' => '--------',
                'business_name' => 'Alorent',
            ])
            ->assertSessionHasErrors('whatsapp_number');
    }
}
