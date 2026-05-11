<?php

namespace App\Http\Controllers;

use App\Models\Medecin;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class MedecinController extends Controller
{
    public function index()
    {
        return Medecin::with('user')->orderBy('nom')->get();
    }

    public function store(Request $request)
    {
        if ($deny = $this->denyUnlessAdmin($request)) {
            return $deny;
        }

        $data = $request->validate([
            'user_id' => ['nullable', 'exists:users,id', Rule::unique('medecins', 'user_id')],
            'nom' => 'required|string|max:255',
            'specialite' => 'nullable|string|max:255',
            'tel' => 'nullable|string|max:50',
            'horaires' => 'nullable|string|max:2000',
        ]);

        return Medecin::create($data)->load('user');
    }

    public function show(Medecin $medecin)
    {
        return $medecin->load('user');
    }

    public function update(Request $request, Medecin $medecin)
    {
        if ($deny = $this->denyUnlessAdmin($request)) {
            return $deny;
        }

        $data = $request->validate([
            'user_id' => ['nullable', 'exists:users,id', Rule::unique('medecins', 'user_id')->ignore($medecin->id)],
            'nom' => 'required|string|max:255',
            'specialite' => 'nullable|string|max:255',
            'tel' => 'nullable|string|max:50',
            'horaires' => 'nullable|string|max:2000',
        ]);

        $medecin->update($data);

        return $medecin->fresh()->load('user');
    }

    public function destroy(Request $request, Medecin $medecin)
    {
        if ($deny = $this->denyUnlessAdmin($request)) {
            return $deny;
        }
        $medecin->delete();

        return response()->json(null, 204);
    }

    private function denyUnlessAdmin(Request $request): ?\Illuminate\Http\JsonResponse
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Seul l’administrateur peut gérer les fiches médecins.'], 403);
        }

        return null;
    }
}
