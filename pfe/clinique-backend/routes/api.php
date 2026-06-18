<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\DossierMedicalController;
use App\Http\Controllers\FactureController;
use App\Http\Controllers\MedecinController;
use App\Http\Controllers\PaiementController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\RendezVousController;
use App\Http\Controllers\UserController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::apiResource('patients', PatientController::class);
    Route::apiResource('medecins', MedecinController::class);
    Route::apiResource('rendez-vous', RendezVousController::class)
        ->parameters(['rendez-vous' => 'rendez_vous']);
    Route::get('/factures/{facture}/pdf', [FactureController::class, 'pdf']);
    Route::apiResource('factures', FactureController::class);

    Route::get('/dossiers/{patient}', [DossierMedicalController::class, 'show']);
    Route::put('/dossiers/{patient}', [DossierMedicalController::class, 'update']);

    Route::post('/paiements', [PaiementController::class, 'store']);

    Route::get('/users', [UserController::class, 'index']);
    Route::post('/users', [UserController::class, 'store']);
    Route::put('/users/{user}', [UserController::class, 'update']);
    Route::delete('/users/{user}', [UserController::class, 'destroy']);
});
