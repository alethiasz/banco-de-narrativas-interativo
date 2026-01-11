<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Dispositivo extends Model
{
    /** @use HasFactory<\Database\Factories\DispositivoFactory> */
    use HasFactory;

    protected $fillable = [
        'tipo',
        'titulo',
        'numero',
        'data',
        'conteudo',
        'comentario',
        'linguagem_acessivel',
    ];

    protected function casts(): array
    {
        return [
            'data' => 'date',
        ];
    }
}
