<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Dispositivo;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DispositivoController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Dispositivo::query();

        if ($request->has('tipo')) {
            $query->where('tipo', $request->tipo);
        }

        $dispositivos = $query->latest()->get();

        return response()->json($dispositivos);
    }

    public function show(string $id): JsonResponse
    {
        $dispositivo = Dispositivo::findOrFail($id);

        return response()->json($dispositivo);
    }
}
