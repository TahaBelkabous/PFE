<?php

namespace App\Http\Controllers;

use App\Models\Medecin;
use App\Models\Patient;
use App\Models\RendezVous;
use Illuminate\Http\Request;

class DossierMedicalController extends Controller
{
    public function show(Request $request, Patient $patient)
    {
        if ($deny = $this->denyUnlessCanAccess($request, $patient)) {
            return $deny;
        }

        return $patient->dossierMedical()->firstOrFail();
    }

    public function update(Request $request, Patient $patient)
    {
        if ($deny = $this->denyUnlessCanAccess($request, $patient)) {
            return $deny;
        }

        $data = $request->validate([
            'allergies' => 'nullable|string|max:5000',
            'antecedents' => 'nullable|string|max:5000',
            'notes' => 'nullable|string|max:10000',
        ]);

        $dossier = $patient->dossierMedical()->firstOrFail();
        $dossier->update($data);

        return $dossier->fresh();
    }

    private function denyUnlessCanAccess(Request $request, Patient $patient): ?\Illuminate\Http\JsonResponse
    {
        $user = $request->user();
        if (in_array($user->role, ['admin', 'secretaire'], true)) {
            return null;
        }

        if ($user->role === 'medecin') {
            $mid = Medecin::where('user_id', $user->id)->value('id');
            if ($mid && RendezVous::where('patient_id', $patient->id)->where('medecin_id', $mid)->exists()) {
                return null;
            }
        }

        return response()->json(['message' => 'Accès au dossier médical refusé.'], 403);
    }
}
