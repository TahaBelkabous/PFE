<?php

namespace App\Http\Controllers;

use App\Models\Medecin;
use App\Models\RendezVous;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class RendezVousController extends Controller
{
    public function index(Request $request)
    {
        $query = RendezVous::with(['patient', 'medecin']);

        if ($request->user()->role === 'medecin') {
            $mid = Medecin::where('user_id', $request->user()->id)->value('id');
            if (! $mid) {
                return collect();
            }
            $query->where('medecin_id', $mid);
        }

        return $query->orderBy('date')->orderBy('heure')->get();
    }

    public function store(Request $request)
    {
        if ($deny = $this->denyUnlessPlanning($request)) {
            return $deny;
        }

        $request->merge(['heure' => $this->normalizeHeure((string) $request->input('heure', ''))]);
        $data = $this->validateRdv($request);

        return RendezVous::create($data)->load(['patient', 'medecin']);
    }

    public function show(Request $request, RendezVous $rendez_vous)
    {
        if ($deny = $this->denyUnlessMedecinOwnsOrStaff($request, $rendez_vous)) {
            return $deny;
        }

        return $rendez_vous->load(['patient', 'medecin']);
    }

    public function update(Request $request, RendezVous $rendez_vous)
    {
        if ($deny = $this->denyUnlessPlanning($request)) {
            return $deny;
        }
        if ($deny = $this->denyUnlessMedecinOwnsOrStaff($request, $rendez_vous)) {
            return $deny;
        }

        $request->merge(['heure' => $this->normalizeHeure((string) $request->input('heure', ''))]);
        $data = $this->validateRdv($request, $rendez_vous->id);

        $rendez_vous->update($data);

        return $rendez_vous->fresh()->load(['patient', 'medecin']);
    }

    public function destroy(Request $request, RendezVous $rendez_vous)
    {
        if ($deny = $this->denyUnlessPlanning($request)) {
            return $deny;
        }
        if ($deny = $this->denyUnlessMedecinOwnsOrStaff($request, $rendez_vous)) {
            return $deny;
        }
        $rendez_vous->delete();

        return response()->json(null, 204);
    }

    private function validateRdv(Request $request, ?int $ignoreId = null): array
    {
        $medecinId = $request->input('medecin_id');
        $date = $request->input('date');

        $heureRule = Rule::unique('rendez_vous', 'heure')->where(function ($query) use ($medecinId, $date) {
            return $query->where('medecin_id', $medecinId)->where('date', $date);
        });

        if ($ignoreId) {
            $heureRule = $heureRule->ignore($ignoreId);
        }

        return $request->validate([
            'patient_id' => 'required|exists:patients,id',
            'medecin_id' => 'required|exists:medecins,id',
            'date' => 'required|date',
            'heure' => ['required', 'string', 'max:8', $heureRule],
            'motif' => 'nullable|string|max:1000',
            'statut' => ['nullable', Rule::in(['planifié', 'annulé', 'terminé'])],
        ]);
    }

    private function normalizeHeure(string $heure): string
    {
        if (preg_match('/^(\d{1,2}):(\d{2})/', $heure, $m)) {
            return str_pad($m[1], 2, '0', STR_PAD_LEFT).':'.$m[2];
        }

        return $heure;
    }

    private function denyUnlessPlanning(Request $request): ?\Illuminate\Http\JsonResponse
    {
        if (! in_array($request->user()->role, ['admin', 'secretaire'], true)) {
            return response()->json(['message' => 'Seuls l’administrateur et la secrétaire peuvent gérer les rendez-vous.'], 403);
        }

        return null;
    }

    private function denyUnlessMedecinOwnsOrStaff(Request $request, RendezVous $rdv): ?\Illuminate\Http\JsonResponse
    {
        $user = $request->user();
        if (in_array($user->role, ['admin', 'secretaire'], true)) {
            return null;
        }
        if ($user->role === 'medecin') {
            $mid = Medecin::where('user_id', $user->id)->value('id');
            if ($mid && (int) $rdv->medecin_id === (int) $mid) {
                return null;
            }
        }

        return response()->json(['message' => 'Accès refusé.'], 403);
    }
}
