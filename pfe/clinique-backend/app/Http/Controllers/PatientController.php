<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\AuthorizesPatientAccess;
use App\Models\Medecin;
use App\Models\Patient;
use Illuminate\Http\Request;

class PatientController extends Controller
{
    use AuthorizesPatientAccess;

    public function index(Request $request)
    {
        $query = Patient::query()->orderBy('nom')->orderBy('prenom');

        if ($request->user()->role === 'medecin') {
            $mid = Medecin::where('user_id', $request->user()->id)->value('id');
            if (! $mid) {
                return collect();
            }
            $query->whereHas('rendezVous', fn ($q) => $q->where('medecin_id', $mid));
        }

        if ($search = $request->query('q')) {
            $term = '%'.$search.'%';
            $query->where(function ($q) use ($term) {
                $q->where('nom', 'like', $term)
                    ->orWhere('prenom', 'like', $term)
                    ->orWhere('tel', 'like', $term);
            });
        }

        return $query->get();
    }

    public function store(Request $request)
    {
        if ($deny = $this->denyUnlessSecretaireOrAdmin($request)) {
            return $deny;
        }

        $data = $request->validate([
            'nom' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'tel' => 'nullable|string|max:50',
            'date_naissance' => 'nullable|date',
            'adresse' => 'nullable|string|max:500',
        ]);

        return Patient::create($data);
    }

    public function show(Request $request, Patient $patient)
    {
        if ($deny = $this->denyUnlessCanAccessPatient($request, $patient)) {
            return $deny;
        }

        return $patient;
    }

    public function update(Request $request, Patient $patient)
    {
        if ($deny = $this->denyUnlessSecretaireOrAdmin($request)) {
            return $deny;
        }

        $data = $request->validate([
            'nom' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'tel' => 'nullable|string|max:50',
            'date_naissance' => 'nullable|date',
            'adresse' => 'nullable|string|max:500',
        ]);

        $patient->update($data);

        return $patient->fresh();
    }

    public function destroy(Request $request, Patient $patient)
    {
        if ($deny = $this->denyUnlessSecretaireOrAdmin($request)) {
            return $deny;
        }
        $patient->delete();

        return response()->json(null, 204);
    }

    private function denyUnlessSecretaireOrAdmin(Request $request): ?\Illuminate\Http\JsonResponse
    {
        if (! in_array($request->user()->role, ['admin', 'secretaire'], true)) {
            return response()->json(['message' => 'Seuls l’administrateur et la secrétaire peuvent gérer les patients.'], 403);
        }

        return null;
    }
}
