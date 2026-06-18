<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Medecin;
use App\Models\Patient;
use App\Models\RendezVous;
use Illuminate\Http\Request;

trait AuthorizesPatientAccess
{
    protected function canAccessPatient(Request $request, Patient $patient): bool
    {
        $user = $request->user();

        if (in_array($user->role, ['admin', 'secretaire'], true)) {
            return true;
        }

        if ($user->role === 'medecin') {
            $mid = Medecin::where('user_id', $user->id)->value('id');

            return $mid && RendezVous::where('patient_id', $patient->id)
                ->where('medecin_id', $mid)
                ->exists();
        }

        return false;
    }

    protected function denyUnlessCanAccessPatient(Request $request, Patient $patient): ?\Illuminate\Http\JsonResponse
    {
        if (! $this->canAccessPatient($request, $patient)) {
            return response()->json(['message' => 'Accès au patient refusé.'], 403);
        }

        return null;
    }
}
