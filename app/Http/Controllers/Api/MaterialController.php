<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Material;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MaterialController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Material::query();

        if ($request->has('tipo')) {
            $query->where('tipo', $request->tipo);
        }

        $materials = $query->latest()->get();

        return response()->json($materials);
    }

    public function show(string $id): JsonResponse
    {
        $material = Material::findOrFail($id);

        return response()->json($material);
    }
}
