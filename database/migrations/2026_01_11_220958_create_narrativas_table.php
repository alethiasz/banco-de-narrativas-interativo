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
        Schema::create('narrativas', function (Blueprint $table) {
            $table->id();
            $table->string('tipo'); // 'de_si' ou 'sobre_si'
            $table->string('titulo');
            $table->text('conteudo');
            $table->string('autor')->nullable();
            $table->string('tipo_autor')->nullable(); // 'estudante', 'docente', 'colega', 'napne'
            $table->string('audio_url')->nullable();
            $table->string('video_url')->nullable();
            $table->text('frase_destaque')->nullable();
            $table->text('analise_critica')->nullable();
            $table->boolean('aprovado')->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('narrativas');
    }
};
