<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('cartografias', function (Blueprint $table) {
            $table->id();
            $table->foreignId('narrativa_id')->nullable()->constrained()->onDelete('cascade');
            $table->string('titulo');
            $table->text('analise_discursiva');
            $table->json('conceitos')->nullable(); // ['subjetivacao', 'governo', 'norma', 'discurso', 'biopolitica']
            $table->string('qr_code')->nullable();
            $table->json('conexoes')->nullable(); // IDs de outras cartografias relacionadas
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cartografias');
    }
};
