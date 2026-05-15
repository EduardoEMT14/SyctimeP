<?php

namespace App\Http\Controllers\Solicitudes;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class SolicitudesController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    private function getToken()
    {
        $token = Session::get('Token_JWT');
        return $token ? str_replace('Bearer ', '', $token) : null;
    }

    /**
     * Obtener todas las solicitudes (permisos y vacaciones) por rango de fechas
     * GET /api/solicitudes/todas?inicio=YYYY-MM-DD&fin=YYYY-MM-DD
     */
    public function todas(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json([
                    'success' => false,
                    'message' => 'No autorizado'
                ], 401);
            }

            $request->validate([
                'inicio' => 'required|date',
                'fin' => 'required|date|after_or_equal:inicio'
            ]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/solicitudes/todas', [
                'inicio' => $request->inicio,
                'fin' => $request->fin
            ]);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            Log::error('Error en todas solicitudes:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener solicitudes'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en todas solicitudes:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }
}
