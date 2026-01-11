<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Narrativa extends Model
{
    /** @use HasFactory<\Database\Factories\NarrativaFactory> */
    use HasFactory;

    protected $fillable = [
        'tipo',
        'titulo',
        'conteudo',
        'autor',
        'tipo_autor',
        'audio_url',
        'video_url',
        'frase_destaque',
        'analise_critica',
        'aprovado',
    ];

    protected function casts(): array
    {
        return [
            'aprovado' => 'boolean',
        ];
    }

    public function cartografias(): HasMany
    {
        return $this->hasMany(Cartografia::class);
    }
}
