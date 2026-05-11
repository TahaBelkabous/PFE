<?php

namespace Database\Seeders;

use App\Models\Facture;
use App\Models\Medecin;
use App\Models\Paiement;
use App\Models\Patient;
use App\Models\RendezVous;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class CliniqueSeeder extends Seeder
{
    public function run(): void
    {
        if (Patient::query()->exists()) {
            return;
        }

        $userMed = User::where('email', 'medecin@clinique.test')->first();

        $m1 = Medecin::create([
            'user_id' => $userMed?->id,
            'nom' => 'Dr. Karim Tazi',
            'specialite' => 'Médecine générale',
            'tel' => '0522001100',
            'horaires' => 'Lun–Ven 9h–17h',
        ]);

        $m2 = Medecin::create([
            'user_id' => null,
            'nom' => 'Dr. Leila Mansouri',
            'specialite' => 'Pédiatrie',
            'tel' => '0522001101',
            'horaires' => 'Mar–Sam 10h–16h',
        ]);

        $p1 = Patient::create([
            'nom' => 'Alami',
            'prenom' => 'Fatima',
            'tel' => '0612345678',
            'date_naissance' => '1992-03-15',
            'adresse' => '12 rue des Lilas, Rabat',
        ]);

        $p2 = Patient::create([
            'nom' => 'Benali',
            'prenom' => 'Omar',
            'tel' => '0698765432',
            'date_naissance' => '1988-11-02',
            'adresse' => null,
        ]);

        $p3 = Patient::create([
            'nom' => 'Idrissi',
            'prenom' => 'Sanae',
            'tel' => '0655112233',
            'date_naissance' => '2001-07-22',
            'adresse' => '5 av. Mohammed V, Salé',
        ]);

        $d1 = Carbon::now()->addDays(2)->toDateString();
        $d2 = Carbon::now()->addDays(5)->toDateString();

        $rdv1 = RendezVous::create([
            'patient_id' => $p1->id,
            'medecin_id' => $m1->id,
            'date' => $d1,
            'heure' => '09:00',
            'motif' => 'Consultation de suivi',
            'statut' => 'planifié',
        ]);

        RendezVous::create([
            'patient_id' => $p2->id,
            'medecin_id' => $m1->id,
            'date' => $d1,
            'heure' => '10:30',
            'motif' => 'Certificat médical',
            'statut' => 'planifié',
        ]);

        RendezVous::create([
            'patient_id' => $p3->id,
            'medecin_id' => $m2->id,
            'date' => $d2,
            'heure' => '14:00',
            'motif' => 'Vaccination',
            'statut' => 'planifié',
        ]);

        $f = Facture::create([
            'patient_id' => $p1->id,
            'rendez_vous_id' => $rdv1->id,
            'montant' => 350.00,
            'etat' => 'non payée',
        ]);

        Paiement::create([
            'facture_id' => $f->id,
            'date' => Carbon::now()->toDateString(),
            'montant' => 100.00,
            'mode' => 'Espèces',
        ]);
    }
}
