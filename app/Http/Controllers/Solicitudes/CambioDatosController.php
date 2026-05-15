<?php

namespace App\Http\Controllers\Solicitudes;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class CambioDatosController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    private function getToken()
    {
        $token = Session::get('Token_JWT');
        return $token ? str_replace('Bearer ', '', $token) : null;
    }

    private function unauthorizedResponse()
    {
        return response()->json([
            'success' => false,
            'message' => 'Sesión no válida'
        ], 401);
    }

    public function cambiosSubordinados()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/buscar/usuarios/subordinados/cambios');

            if ($response->successful()) {
                return response()->json($response->json());
            }

            Log::error('Error en cambiosSubordinados:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener cambios pendientes'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en cambiosSubordinados:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    public function autorizarCambios(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/usuario/autorizacion/cambios', $request->all());

            if ($response->successful()) {
                return response()->json($response->json());
            }

            Log::error('Error en autorizarCambios:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al autorizar cambios'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en autorizarCambios:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Obtener mis cambios (para el usuario logueado)
     * GET /api/buscar/usuarios/mis_cambios
     */
    public function misCambios()
    {
        try {
            $token = $this->getToken();
            $userId = Session::get('IdUsuario'); // 👈 Obtiene el ID de la sesión

            if (!$token || !$userId) {
                return response()->json(['success' => false, 'message' => 'No autorizado'], 401);
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/buscar/usuarios/cambios/' . $userId);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return response()->json(['success' => false, 'message' => 'Error al obtener cambios'], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en misCambios:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }
}
