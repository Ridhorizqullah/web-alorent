<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class RentalInquiry extends Model
{
    protected $fillable = [
        'inquiry_code',
        'customer_name',
        'customer_phone',
        'start_date',
        'duration_days',
        'notes',
        'estimated_total',
        'status',
    ];

    protected $casts = [
        'start_date' => 'date:Y-m-d',
        'duration_days' => 'integer',
        'estimated_total' => 'integer',
    ];

    public function items(): HasMany
    {
        return $this->hasMany(RentalInquiryItem::class);
    }
}
