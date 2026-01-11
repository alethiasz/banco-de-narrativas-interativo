<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Cartografia;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CartografiaController extends Controller
{
    public function index(): JsonResponse
    {
        $cartografias = Cartografia::with('narrativa')->latest()->get();

        return response()->json($cartografias);
    }

    public function show(string $id): JsonResponse
    {
        $cartografia = Cartografia::with('narrativa')->findOrFail($id);

        return response()->json($cartografia);
    }
}
