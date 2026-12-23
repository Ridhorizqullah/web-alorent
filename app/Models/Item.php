<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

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
        'image_path',
    ];

    protected $casts = [
        'daily_price' => 'integer',
        'stock_qty' => 'integer',
        'is_available' => 'boolean',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }
}
