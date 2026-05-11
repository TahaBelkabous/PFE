<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Facture extends Model
{
    protected $fillable = [
        'patient_id',
        'rendez_vous_id',
        'montant',
        'etat',
    ];

    protected function casts(): array
    {
        return [
            'montant' => 'decimal:2',
        ];
    }

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function rendezVous(): BelongsTo
    {
        return $this->belongsTo(RendezVous::class);
    }

    public function paiements(): HasMany
    {
        return $this->hasMany(Paiement::class);
    }

    public function refreshEtat(): void
    {
        $totalPaye = (float) (Paiement::query()->where('facture_id', $this->id)->sum('montant') ?: 0);
        $montant = (float) $this->montant;

        if ($totalPaye <= 0) {
            $etat = 'non payée';
        } elseif ($totalPaye + 0.0001 >= $montant) {
            $etat = 'payée';
        } else {
            $etat = 'partiellement payée';
        }

        if ($this->etat !== $etat) {
            $this->forceFill(['etat' => $etat])->save();
        }
    }
}
