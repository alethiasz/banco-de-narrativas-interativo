<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Narrativa;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NarrativaController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Narrativa::query();

        if ($request->has('tipo')) {
            $query->where('tipo', $request->tipo);
        }

        if ($request->has('aprovado')) {
            $query->where('aprovado', $request->boolean('aprovado'));
        } else {
            $query->where('aprovado', true);
        }

        $narrativas = $query->latest()->get();

        return response()->json($narrativas);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'tipo' => 'required|in:de_si,sobre_si',
            'titulo' => 'required|string|max:255',
            'conteudo' => 'required|string',
            'autor' => 'nullable|string|max:255',
            'tipo_autor' => 'nullable|string|max:255',
            'audio_url' => 'nullable|url',
            'video_url' => 'nullable|url',
            'frase_destaque' => 'nullable|string',
            'analise_critica' => 'nullable|string',
        ]);

        $narrativa = Narrativa::create($validated);

        return response()->json($narrativa, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id): JsonResponse
    {
        $narrativa = Narrativa::with('cartografias')->findOrFail($id);

        return response()->json($narrativa);
    }
}
