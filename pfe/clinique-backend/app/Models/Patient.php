<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Patient extends Model
{
    protected $fillable = [
        'nom',
        'prenom',
        'tel',
        'date_naissance',
        'adresse',
    ];

    protected static function booted(): void
    {
        static::created(function (Patient $patient) {
            DossierMedical::create([
                'patient_id' => $patient->id,
                'allergies' => null,
                'antecedents' => null,
                'notes' => null,
            ]);
        });
    }

    protected function casts(): array
    {
        return [
            'date_naissance' => 'date',
        ];
    }

    public function dossierMedical(): HasOne
    {
        return $this->hasOne(DossierMedical::class);
    }

    public function rendezVous(): HasMany
    {
        return $this->hasMany(RendezVous::class);
    }

    public function factures(): HasMany
    {
        return $this->hasMany(Facture::class);
    }
}
