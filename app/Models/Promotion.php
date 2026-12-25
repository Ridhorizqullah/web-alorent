<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Promotion extends Model
{
    protected $fillable = [
        'title',
        'subtitle',
        'placement',
        'media_type',
        'media_path',
        'cta_label',
        'cta_url',
        'sort_order',
        'is_active',
        'starts_at',
        'ends_at',
    ];

    protected $casts = [
        'sort_order' => 'integer',
        'is_active' => 'boolean',
        'starts_at' => 'date:Y-m-d',
        'ends_at' => 'date:Y-m-d',
    ];

    public function scopeActiveFor(Builder $query, string $placement): Builder
    {
        $today = now()->toDateString();

        return $query
            ->where('is_active', true)
            ->whereIn('placement', [$placement, 'both'])
            ->where(fn ($q) => $q->whereNull('starts_at')->orWhere('starts_at', '<=', $today))
            ->where(fn ($q) => $q->whereNull('ends_at')->orWhere('ends_at', '>=', $today))
            ->orderBy('sort_order')
            ->orderByDesc('id');
    }
}
