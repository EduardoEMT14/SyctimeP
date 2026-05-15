<?php

namespace App\Http\Controllers\Configuracion;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class DispositivoController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/dispositivos';
    private $timeout = 30;

    private function errorResponse($message, $status)
    {
        return response()->json([
            'success' => false,
            'message' => $message
        ], $status);
    }

    private function serverErrorResponse($message)
    {
        Log::error($message);
        return response()->json([
            'success' => false,
            'message' => 'Error de conexión con el servidor'
        ], 500);
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return view('dispositivos.index');
    }

    /**
     * Get all dispositivos via API.
     * GET /
     */
    public function getDispositivos()
    {
        $token = $this->getToken();

        if (!$token) {
            return $this->unauthorizedResponse();
        }

        try {
            $response = Http::withToken($token)
                ->timeout($this->timeout)
                ->get($this->apiUrl . '/');

            if ($response->successful()) {
                return response()->json($response->json());
            }

            Log::error('Error al obtener dispositivos', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return $this->errorResponse('Error al obtener dispositivos', $response->status());
        } catch (\Exception $e) {
            return $this->serverErrorResponse('Error en getDispositivos: ' . $e->getMessage());
        }
    }

    /**
     * Get a single dispositivo by ID.
     * GET /{id}
     */
    public function getDispositivo($id)
    {
        $token = $this->getToken();

        if (!$token) {
            return $this->unauthorizedResponse();
        }

        try {
            $response = Http::withToken($token)
                ->timeout($this->timeout)
                ->get($this->apiUrl . '/' . $id);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            if ($response->status() == 404) {
                return response()->json(['error' => 'Dispositivo no encontrado'], 404);
            }

            return $this->errorResponse('Error al obtener dispositivo', $response->status());
        } catch (\Exception $e) {
            return $this->serverErrorResponse('Error en getDispositivo: ' . $e->getMessage());
        }
    }

    /**
     * Store a newly created dispositivo.
     * POST /
     */
    public function store(Request $request)
    {
        $token = $this->getToken();

        if (!$token) {
            return $this->unauthorizedResponse();
        }

        try {
            $data = [
                'nombre' => $request->nombreDispositivo,
                'descripcion' => $request->descripcion,
                'ip' => $request->ip
            ];

            Log::info('Creando dispositivo', ['data' => $data]);

            $response = Http::withToken($token)
                ->timeout($this->timeout)
                ->post($this->apiUrl . '/', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Dispositivo creado exitosamente',
                    'data' => $response->json()
                ]);
            }

            Log::error('Error al crear dispositivo', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al crear el dispositivo',
                'details' => $response->body()
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Excepción al crear dispositivo: ' . $e->getMessage());
            return $this->serverErrorResponse('Error en store: ' . $e->getMessage());
        }
    }

    /**
     * Update the specified dispositivo.
     * PATCH /
     */
    public function update(Request $request)
    {
        $token = $this->getToken();

        if (!$token) {
            return $this->unauthorizedResponse();
        }

        try {
            $data = [
                'idDispositivo' => (int)$request->idDispositivo,
                'nombre' => $request->nombreDispositivo,
                'descripcion' => $request->descripcion,
                'ip' => $request->ip
            ];

            Log::info('Actualizando dispositivo', ['data' => $data]);

            $response = Http::withToken($token)
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Dispositivo actualizado exitosamente',
                    'data' => $response->json()
                ]);
            }

            Log::error('Error al actualizar dispositivo', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar el dispositivo',
                'details' => $response->body()
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Excepción al actualizar dispositivo: ' . $e->getMessage());
            return $this->serverErrorResponse('Error en update: ' . $e->getMessage());
        }
    }

    /**
     * Dar de baja un dispositivo (eliminación lógica)
     * PATCH /baja
     */
    public function darBaja(Request $request)
    {
        $token = $this->getToken();

        if (!$token) {
            return $this->unauthorizedResponse();
        }

        try {
            $validated = $request->validate([
                'idDispositivo' => 'required|integer'
            ]);

            Log::info('Dando de baja dispositivo', ['idDispositivo' => $validated['idDispositivo']]);

            $response = Http::withToken($token)
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/baja', [
                    'idDispositivo' => $validated['idDispositivo']
                ]);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Dispositivo dado de baja correctamente'
                ]);
            }

            Log::error('Error al dar de baja dispositivo', [
                'id' => $validated['idDispositivo'],
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al dar de baja el dispositivo'
            ], $response->status());
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error de validación',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Excepción al dar de baja dispositivo: ' . $e->getMessage());
            return $this->serverErrorResponse('Error en darBaja: ' . $e->getMessage());
        }
    }

    /**
     * Get dispositivos with sync status.
     * GET /sincronizacion
     */
    public function getDispositivosConEstado()
    {
        $token = $this->getToken();

        Log::info('Token en getDispositivosConEstado', [
            'token_existe' => !empty($token),
            'token_inicio' => $token ? substr($token, 0, 20) . '...' : 'null'
        ]);

        if (!$token) {
            return $this->unauthorizedResponse();
        }

        try {
            Log::info('Consultando API Java - Sincronización', [
                'url' => $this->apiUrl . '/sincronizacion'
            ]);

            $response = Http::withToken($token)
                ->timeout($this->timeout)
                ->get($this->apiUrl . '/sincronizacion');

            Log::info('Respuesta API Java', [
                'status' => $response->status()
            ]);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener dispositivos con estado',
                'status' => $response->status(),
                'details' => $response->body()
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Excepción en getDispositivosConEstado: ' . $e->getMessage());
            return $this->serverErrorResponse('Error: ' . $e->getMessage());
        }
    }

    /**
     * Get fecha y hora de un dispositivo específico.
     * GET /horafecha/{idDispositivo}
     */
    public function getFechaHora($idDispositivo)
    {
        $token = $this->getToken();

        if (!$token) {
            return $this->unauthorizedResponse();
        }

        try {
            Log::info('Consultando fecha/hora del dispositivo', ['id' => $idDispositivo]);

            $response = Http::withToken($token)
                ->timeout($this->timeout)
                ->get($this->apiUrl . '/horafecha/' . $idDispositivo);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            if ($response->status() == 404) {
                return response()->json([
                    'success' => false,
                    'message' => 'Dispositivo no encontrado'
                ], 404);
            }

            Log::error('Error al obtener fecha/hora del dispositivo', [
                'id' => $idDispositivo,
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener fecha/hora del dispositivo'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Excepción en getFechaHora: ' . $e->getMessage());
            return $this->serverErrorResponse('Error: ' . $e->getMessage());
        }
    }

    /**
     * Sincronizar un dispositivo específico.
     * PATCH /sincronizacion/{idDispositivo}
     */
    public function sincronizarDispositivo($idDispositivo)
    {
        $token = $this->getToken();

        if (!$token) {
            return $this->unauthorizedResponse();
        }

        try {
            Log::info('Sincronizando dispositivo', ['id' => $idDispositivo]);

            $response = Http::withToken($token)
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/sincronizacion/' . $idDispositivo);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Dispositivo sincronizado exitosamente',
                    'data' => $response->json()
                ]);
            }

            if ($response->status() == 404) {
                return response()->json([
                    'success' => false,
                    'message' => 'Dispositivo no encontrado'
                ], 404);
            }

            Log::error('Error al sincronizar dispositivo', [
                'id' => $idDispositivo,
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al sincronizar el dispositivo'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Excepción en sincronizarDispositivo: ' . $e->getMessage());
            return $this->serverErrorResponse('Error: ' . $e->getMessage());
        }
    }

    /**
     * Actualizar fecha y hora de un dispositivo.
     * PATCH /horafecha
     */
    public function actualizarFechaHora(Request $request)
    {
        $token = $this->getToken();

        if (!$token) {
            return $this->unauthorizedResponse();
        }

        try {
            $validated = $request->validate([
                'idDispositivo' => 'required|integer',
                'fecha' => 'required|date|date_format:Y-m-d',
                'hora' => 'required|date_format:H:i:s'
            ]);

            Log::info('Actualizando fecha/hora del dispositivo', $validated);

            $response = Http::withToken($token)
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/horafecha', $validated);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Fecha y hora actualizadas exitosamente',
                    'data' => $response->json()
                ]);
            }

            if ($response->status() == 404) {
                return response()->json([
                    'success' => false,
                    'message' => 'Dispositivo no encontrado'
                ], 404);
            }

            Log::error('Error al actualizar fecha/hora', [
                'data' => $validated,
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar fecha y hora del dispositivo'
            ], $response->status());
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error de validación',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Excepción en actualizarFechaHora: ' . $e->getMessage());
            return $this->serverErrorResponse('Error: ' . $e->getMessage());
        }
    }

    /**
     * Obtener token de sesión
     */
    private function getToken()
    {
        $token = Session::get('Token_JWT');
        return $token ? str_replace('Bearer ', '', $token) : null;
    }

    /**
     * Respuesta no autorizada
     */
    private function unauthorizedResponse()
    {
        return response()->json([
            'success' => false,
            'message' => 'Sesión no válida'
        ], 401);
    }
}