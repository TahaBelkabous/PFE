<?php

namespace App\Http\Controllers;

use App\Models\Facture;
use App\Models\RendezVous;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class FactureController extends Controller
{
    public function index(Request $request)
    {
        if ($request->user()->role === 'medecin') {
            return response()->json([]);
        }

        return Facture::with(['patient', 'rendezVous', 'paiements'])
            ->orderByDesc('id')
            ->get();
    }

    public function store(Request $request)
    {
        if ($deny = $this->denyUnlessSecretaireOrAdmin($request)) {
            return $deny;
        }

        $data = $request->validate([
            'rendez_vous_id' => ['required', 'exists:rendez_vous,id', Rule::unique('factures', 'rendez_vous_id')],
            'montant' => 'required|numeric|min:0',
        ]);

        $rdv = RendezVous::findOrFail($data['rendez_vous_id']);

        return Facture::create([
            'patient_id' => $rdv->patient_id,
            'rendez_vous_id' => $rdv->id,
            'montant' => $data['montant'],
            'etat' => 'non payée',
        ])->load(['patient', 'rendezVous', 'paiements']);
    }

    public function show(Request $request, Facture $facture)
    {
        if ($deny = $this->denyUnlessSecretaireOrAdmin($request)) {
            return $deny;
        }

        return $facture->load(['patient', 'rendezVous', 'paiements']);
    }

    public function update(Request $request, Facture $facture)
    {
        if ($deny = $this->denyUnlessSecretaireOrAdmin($request)) {
            return $deny;
        }

        $data = $request->validate([
            'montant' => 'required|numeric|min:0',
        ]);

        $paye = (float) $facture->paiements()->sum('montant');
        if ((float) $data['montant'] + 0.00001 < $paye) {
            return response()->json([
                'message' => 'Le montant de la facture ne peut pas être inférieur aux paiements déjà enregistrés.',
            ], 422);
        }

        $facture->update($data);
        $facture->refreshEtat();

        return $facture->fresh()->load(['patient', 'rendezVous', 'paiements']);
    }

    public function destroy(Request $request, Facture $facture)
    {
        if ($deny = $this->denyUnlessSecretaireOrAdmin($request)) {
            return $deny;
        }
        $facture->delete();

        return response()->json(null, 204);
    }

    public function pdf(Request $request, Facture $facture)
    {
        if ($deny = $this->denyUnlessSecretaireOrAdmin($request)) {
            return $deny;
        }

        $facture->load(['patient', 'rendezVous.medecin', 'paiements']);

        $filename = 'facture-'.$facture->id.'.pdf';

        return Pdf::loadView('factures.pdf', compact('facture'))
            ->download($filename);
    }

    private function denyUnlessSecretaireOrAdmin(Request $request): ?\Illuminate\Http\JsonResponse
    {
        if (! in_array($request->user()->role, ['admin', 'secretaire'], true)) {
            return response()->json(['message' => 'Seuls l’administrateur et la secrétaire peuvent gérer la facturation.'], 403);
        }

        return null;
    }
}
