<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RentalInquiryItem extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'rental_inquiry_id',
        'item_id',
        'item_name_snapshot',
        'daily_price_snapshot',
        'quantity',
        'discount_percent',
        'subtotal',
    ];

    protected $casts = [
        'daily_price_snapshot' => 'integer',
        'quantity' => 'integer',
        'discount_percent' => 'integer',
        'subtotal' => 'integer',
    ];

    public function inquiry(): BelongsTo
    {
        return $this->belongsTo(RentalInquiry::class, 'rental_inquiry_id');
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(Item::class);
    }
}
