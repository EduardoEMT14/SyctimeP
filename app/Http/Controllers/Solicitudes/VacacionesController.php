<?php

namespace App\Http\Controllers\Solicitudes;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class VacacionesController extends Controller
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

    /**
     * Obtener días disponibles de vacaciones para el usuario actual
     * GET /api/solicitudes/vacaciones/disponible
     */
    public function disponible()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/solicitudes/vacaciones/disponible');

            if ($response->successful()) {
                return response()->json($response->json());
            }

            Log::error('Error en vacaciones disponible:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener días disponibles de vacaciones'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en vacaciones disponible:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Obtener solicitudes de vacaciones pendientes de autorizar (Admin)
     * GET /api/solicitudes/vacaciones/por_autorizar
     */
    public function porAutorizar()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/solicitudes/vacaciones/por_autorizar');

            if ($response->successful()) {
                return response()->json($response->json());
            }

            Log::error('Error en vacaciones porAutorizar:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener solicitudes de vacaciones'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en vacaciones porAutorizar:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Obtener mis solicitudes de vacaciones (Empleado)
     * GET /api/solicitudes/vacaciones/las_mias
     */
    public function lasMias()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/solicitudes/vacaciones/las_mias');

            if ($response->successful()) {
                return response()->json($response->json());
            }

            Log::error('Error en vacaciones lasMias:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener mis solicitudes de vacaciones'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en vacaciones lasMias:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Obtener subordinados para autorizar vacaciones (Admin)
     * GET /api/solicitudes/vacaciones/subordinados
     */
    public function subordinados()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/solicitudes/vacaciones/Subordinados');

            if ($response->successful()) {
                return response()->json($response->json());
            }

            Log::error('Error en vacaciones subordinados:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener subordinados'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en vacaciones subordinados:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Obtener jefes que pueden autorizar vacaciones (Empleado)
     * GET /api/solicitudes/vacaciones/jefes
     */
    public function jefes()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/solicitudes/vacaciones/jefes');

            if ($response->successful()) {
                return response()->json($response->json());
            }

            Log::error('Error en vacaciones jefes:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener jefes'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en vacaciones jefes:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Crear nueva solicitud de vacaciones
     * POST /api/solicitudes/vacaciones
     */
    public function store(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $payload = [
                'fechaDesde' => $request->fechaDesde,
                'fechaHasta' => $request->fechaHasta
            ];

            if ($request->has('comentario')) {
                $payload['comentario'] = $request->comentario;
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->post($this->apiUrl . '/solicitudes/vacaciones', $payload);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            Log::error('Error en store vacaciones:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al crear solicitud de vacaciones',
                'errors' => $errorData['errores'] ?? null
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en store vacaciones:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Actualizar solicitud de vacaciones (cancelar, autorizar, etc.)
     * PATCH /api/solicitudes/vacaciones
     */
    public function update(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $payload = [];

            // Campos que se pueden actualizar
            if ($request->has('idSolicitudVacaciones')) {
                $payload['idSolicitudVacaciones'] = $request->idSolicitudVacaciones;
            }

            if ($request->has('estado')) {
                $payload['estado'] = $request->estado;
            }

            if ($request->has('comentario')) {
                $payload['comentario'] = $request->comentario;
            }

            if ($request->has('fechaDesde')) {
                $payload['fechaDesde'] = $request->fechaDesde;
            }

            if ($request->has('fechaHasta')) {
                $payload['fechaHasta'] = $request->fechaHasta;
            }

            if (empty($payload)) {
                return response()->json([
                    'success' => false,
                    'message' => 'No hay datos para actualizar'
                ], 400);
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/solicitudes/vacaciones', $payload);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            Log::error('Error en update vacaciones:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al actualizar solicitud de vacaciones',
                'errors' => $errorData['errores'] ?? null
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en update vacaciones:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }
}
