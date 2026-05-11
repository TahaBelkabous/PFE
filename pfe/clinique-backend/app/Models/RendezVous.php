<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class RendezVous extends Model
{
    protected $table = 'rendez_vous';

    protected $fillable = [
        'patient_id',
        'medecin_id',
        'date',
        'heure',
        'statut',
        'motif',
    ];

    protected $appends = [
        'date_heure',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
        ];
    }

    public function getDateHeureAttribute(): string
    {
        $d = $this->date instanceof \DateTimeInterface
            ? $this->date->format('Y-m-d')
            : (string) $this->date;

        return $d.'T'.$this->normalizeHeure($this->heure);
    }

    private function normalizeHeure(?string $heure): string
    {
        if (! $heure) {
            return '00:00';
        }
        if (strlen($heure) >= 5) {
            return substr($heure, 0, 5);
        }

        return $heure;
    }

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function medecin(): BelongsTo
    {
        return $this->belongsTo(Medecin::class);
    }

    public function facture(): HasOne
    {
        return $this->hasOne(Facture::class);
    }
}
