<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::disableForeignKeyConstraints();

        Schema::dropIfExists('paiements');
        Schema::dropIfExists('factures');
        Schema::dropIfExists('rendez_vous');
        Schema::dropIfExists('dossiers_medicaux');
        Schema::dropIfExists('medecins');
        Schema::dropIfExists('patients');

        Schema::enableForeignKeyConstraints();

        Schema::create('patients', function (Blueprint $table) {
            $table->id();
            $table->string('nom');
            $table->string('prenom');
            $table->string('tel')->nullable();
            $table->date('date_naissance')->nullable();
            $table->string('adresse')->nullable();
            $table->timestamps();
            $table->index('nom');
            $table->index('tel');
        });

        Schema::create('medecins', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('nom');
            $table->string('specialite')->nullable();
            $table->string('tel')->nullable();
            $table->text('horaires')->nullable();
            $table->timestamps();
        });

        Schema::create('rendez_vous', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained('patients')->cascadeOnDelete();
            $table->foreignId('medecin_id')->constrained('medecins')->cascadeOnDelete();
            $table->date('date');
            $table->string('heure', 8);
            $table->string('statut')->default('planifié');
            $table->string('motif')->nullable();
            $table->timestamps();
            $table->unique(['medecin_id', 'date', 'heure']);
        });

        Schema::create('dossiers_medicaux', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->unique()->constrained('patients')->cascadeOnDelete();
            $table->text('allergies')->nullable();
            $table->text('antecedents')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('factures', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained('patients')->cascadeOnDelete();
            $table->foreignId('rendez_vous_id')->constrained('rendez_vous')->cascadeOnDelete();
            $table->decimal('montant', 10, 2);
            $table->string('etat')->default('non payée');
            $table->timestamps();
            $table->unique('rendez_vous_id');
        });

        Schema::create('paiements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('facture_id')->constrained('factures')->cascadeOnDelete();
            $table->date('date');
            $table->decimal('montant', 10, 2);
            $table->string('mode', 64);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::disableForeignKeyConstraints();
        Schema::dropIfExists('paiements');
        Schema::dropIfExists('factures');
        Schema::dropIfExists('dossiers_medicaux');
        Schema::dropIfExists('rendez_vous');
        Schema::dropIfExists('medecins');
        Schema::dropIfExists('patients');
        Schema::enableForeignKeyConstraints();
    }
};
