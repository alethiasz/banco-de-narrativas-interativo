<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Cartografia extends Model
{
    /** @use HasFactory<\Database\Factories\CartografiaFactory> */
    use HasFactory;

    protected $fillable = [
        'narrativa_id',
        'titulo',
        'analise_discursiva',
        'conceitos',
        'qr_code',
        'conexoes',
    ];

    protected function casts(): array
    {
        return [
            'conceitos' => 'array',
            'conexoes' => 'array',
        ];
    }

    public function narrativa(): BelongsTo
    {
        return $this->belongsTo(Narrativa::class);
    }
}
