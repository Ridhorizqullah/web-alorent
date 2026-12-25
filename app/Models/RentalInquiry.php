<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class RentalInquiry extends Model
{
    protected $fillable = [
        'inquiry_code',
        'invoice_number',
        'invoice_date',
        'due_date',
        'customer_name',
        'customer_phone',
        'customer_address',
        'start_date',
        'duration_days',
        'notes',
        'estimated_total',
        'discount_amount',
        'additional_fee_label',
        'additional_fee_amount',
        'dp_amount',
        'payment_method',
        'bank_account',
        'invoice_notes',
        'status',
        'payment_status',
    ];

    protected $casts = [
        'invoice_date' => 'date:Y-m-d',
        'due_date' => 'date:Y-m-d',
        'start_date' => 'date:Y-m-d',
        'duration_days' => 'integer',
        'estimated_total' => 'integer',
        'discount_amount' => 'integer',
        'additional_fee_amount' => 'integer',
        'dp_amount' => 'integer',
    ];

    public function items(): HasMany
    {
        return $this->hasMany(RentalInquiryItem::class);
    }
}
