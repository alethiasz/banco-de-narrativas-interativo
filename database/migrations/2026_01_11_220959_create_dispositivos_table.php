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
        Schema::create('dispositivos', function (Blueprint $table) {
            $table->id();
            $table->string('tipo'); // 'lei', 'instrucao_normativa', 'politica_institucional'
            $table->string('titulo');
            $table->string('numero')->nullable();
            $table->date('data')->nullable();
            $table->text('conteudo');
            $table->text('comentario')->nullable();
            $table->string('linguagem_acessivel')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('dispositivos');
    }
};
