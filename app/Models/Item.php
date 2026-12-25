<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Item extends Model
{
    protected $fillable = [
        'category_id',
        'item_code',
        'name',
        'slug',
        'unit',
        'description',
        'specifications',
        'daily_price',
        'stock_qty',
        'is_available',
        'is_new',
        'discount_percent',
        'image_path',
    ];

    protected $casts = [
        'daily_price' => 'integer',
        'stock_qty' => 'integer',
        'is_available' => 'boolean',
        'is_new' => 'boolean',
        'discount_percent' => 'integer',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ItemImage::class)->orderBy('sort_order')->orderBy('id');
    }

    public function effectiveDailyPrice(): int
    {
        $discount = (int) ($this->discount_percent ?? 0);
        if ($discount > 0 && $discount <= 90) {
            return (int) round($this->daily_price * (100 - $discount) / 100);
        }

        return (int) $this->daily_price;
    }
}
