<?php

namespace App\Http\Controllers;

use App\Models\Facture;
use App\Models\Paiement;
use Illuminate\Http\Request;

class PaiementController extends Controller
{
    public function store(Request $request)
    {
        if (! in_array($request->user()->role, ['admin', 'secretaire'], true)) {
            return response()->json(['message' => 'Seuls l’administrateur et la secrétaire peuvent enregistrer un paiement.'], 403);
        }

        $data = $request->validate([
            'facture_id' => 'required|exists:factures,id',
            'montant' => 'required|numeric|min:0.01',
            'mode' => 'required|string|max:64',
            'date' => 'nullable|date',
        ]);

        $facture = Facture::with('paiements')->findOrFail($data['facture_id']);
        $deja = (float) $facture->paiements->sum('montant');
        $max = (float) $facture->montant;

        if ($deja + (float) $data['montant'] > $max + 0.00001) {
            return response()->json([
                'message' => 'Le total des paiements ne peut pas dépasser le montant de la facture.',
            ], 422);
        }

        $paiement = Paiement::create([
            'facture_id' => $facture->id,
            'date' => $data['date'] ?? now()->toDateString(),
            'montant' => $data['montant'],
            'mode' => $data['mode'],
        ]);

        $facture->refreshEtat();

        return $paiement->load('facture');
    }
}
