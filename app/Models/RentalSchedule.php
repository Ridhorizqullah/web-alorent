<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RentalSchedule extends Model
{
    protected $fillable = [
        'customer_name',
        'customer_phone',
        'item_summary',
        'start_date',
        'end_date',
        'notes',
        'status',
    ];

    protected $casts = [
        'start_date' => 'date:Y-m-d',
        'end_date' => 'date:Y-m-d',
    ];
}
