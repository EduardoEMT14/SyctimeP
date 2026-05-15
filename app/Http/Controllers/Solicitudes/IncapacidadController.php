<?php

namespace App\Http\Controllers\Solicitudes;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class IncapacidadController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    private function getToken()
    {
        $token = Session::get('Token_JWT');
        return $token ? str_replace('Bearer ', '', $token) : null;
    }

    /**
     * Crear nueva incapacidad
     * POST /api/incapacidades
     */
    public function store(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'No autorizado'], 401);
            }

            $payload = [
                'idPersona' => $request->idPersona,
                'folio' => $request->folio,
                'fechaDesde' => $request->fechaDesde,
                'fechaHasta' => $request->fechaHasta,
                'cantidad' => $request->cantidad,
                'incapacidad' => $request->incapacidad
            ];

            Log::info('Payload a API externa:', $payload);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->post($this->apiUrl . '/incapacidades', $payload);

            Log::info('Respuesta API externa:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al crear incapacidad',
                'details' => $response->body()
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en store incapacidad:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Actualizar incapacidad
     * PATCH /api/incapacidades
     */
    public function update(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'No autorizado'], 401);
            }

            $payload = $request->only(['idIncapacidad', 'idPersona', 'folio', 'fechaDesde', 'fechaHasta', 'cantidad', 'incapacidad']);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/incapacidades', $payload);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar incapacidad'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en update incapacidad:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    /**
     * Eliminar incapacidad
     * DELETE /api/incapacidades
     */
    public function destroy(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'No autorizado'], 401);
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->delete($this->apiUrl . '/incapacidades', [
                'idIncapacidad' => $request->idIncapacidad
            ]);

            if ($response->successful()) {
                return response()->json(['success' => true]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar incapacidad'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en destroy incapacidad:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    /**
     * Consultar incapacidades por usuario y rango de fechas
     * GET /api/incapacidades/usuario?inicio=&fin=&idUsuario=
     */
    public function consultar(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'No autorizado'], 401);
            }

            $params = [];
            if ($request->has('inicio')) $params['inicio'] = $request->inicio;
            if ($request->has('fin')) $params['fin'] = $request->fin;
            if ($request->has('idUsuario')) $params['idUsuario'] = $request->idUsuario;

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/incapacidades/usuario', $params);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al consultar incapacidades'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en consultar incapacidad:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    public function getTipos()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['error' => 'No autorizado'], 401);
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout(10)->get($this->apiUrl . '/catalogos/editables/INCAPACIDADES');

            if ($response->successful()) {
                $data = $response->json();
                // Si viene con estructura {success: true, data: [...]}
                if (isset($data['data']) && is_array($data['data'])) {
                    return response()->json($data['data']);
                }
                return response()->json($data);
            }

            return response()->json([]);
        } catch (\Exception $e) {
            Log::error('Error getTipos: ' . $e->getMessage());
            return response()->json([]);
        }
    }
}
