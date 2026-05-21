<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Paiement extends Model
{
    protected $fillable = [
        'facture_id',
        'date',
        'montant',
        'mode',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
            'montant' => 'decimal:2',
        ];
    }

    public function facture(): BelongsTo
    {
        return $this->belongsTo(Facture::class);
    }

    protected static function booted(): void
    {
        static::created(function (Paiement $paiement) {
            $paiement->facture?->refreshEtat();
        });

        static::updated(function (Paiement $paiement) {
            $paiement->facture?->refreshEtat();
        });

        static::deleted(function (Paiement $paiement) {
            $paiement->facture?->refreshEtat();
        });
    }
}
