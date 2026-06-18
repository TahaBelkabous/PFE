<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\AuthorizesPatientAccess;
use App\Models\Patient;
use Illuminate\Http\Request;

class DossierMedicalController extends Controller
{
    use AuthorizesPatientAccess;

    public function show(Request $request, Patient $patient)
    {
        if ($deny = $this->denyUnlessCanAccessPatient($request, $patient)) {
            return $deny;
        }

        return $patient->dossierMedical()->firstOrFail();
    }

    public function update(Request $request, Patient $patient)
    {
        if ($deny = $this->denyUnlessCanAccessPatient($request, $patient)) {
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
}
