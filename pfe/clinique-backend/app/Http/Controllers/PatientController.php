<?php

namespace App\Http\Controllers;

use App\Models\Patient;
use Illuminate\Http\Request;

class PatientController extends Controller
{
    public function index(Request $request)
    {
        $query = Patient::query()->with('dossierMedical')->orderBy('nom')->orderBy('prenom');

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

        return Patient::create($data)->load('dossierMedical');
    }

    public function show(Patient $patient)
    {
        return $patient->load('dossierMedical');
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

        return $patient->fresh()->load('dossierMedical');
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
