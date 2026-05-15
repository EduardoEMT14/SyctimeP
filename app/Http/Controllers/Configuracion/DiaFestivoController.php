<?php

namespace App\Http\Controllers\Configuracion;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class DiaFestivoController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    public function getDiasFestivos()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/diasfestivos');

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json()
                ]);
            }

            return $this->errorResponse('Error al obtener días festivos', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getDiasFestivos:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener días festivos');
        }
    }

    public function getDiaFestivoById($id)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/diasfestivos/' . $id);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Día festivo no encontrado'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getDiaFestivoById:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener día festivo');
        }
    }
    /**
     * Dar de baja un día festivo (eliminación lógica)
     * PATCH /diasfestivos/baja
     */
    public function darBajaDiaFestivo(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $validated = $request->validate([
                'idDiaFestivo' => 'required|integer'
            ]);

            Log::info('Dando de baja día festivo:', ['idDiaFestivo' => $validated['idDiaFestivo']]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/diasfestivos/baja', [
                    'idDiaFestivo' => $validated['idDiaFestivo']
                ]);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Día festivo dado de baja correctamente'
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al dar de baja: ' . $response->body()
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en darBajaDiaFestivo:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }
    /**
     * Eliminar relaciones de un día festivo (usuarios o agrupaciones)
     * PATCH /diasfestivos/relacion
     */
    public function eliminarRelaciones(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $validated = $request->validate([
                'idDiaFestivo' => 'required|integer',
                'agrupaciones' => 'sometimes|array',
                'agrupaciones.*.idAgrup' => 'required|integer',
                'usuarios' => 'sometimes|array',
                'usuarios.*.idPersona' => 'required|integer'
            ]);

            // Construir payload solo con los campos que vienen en la request
            $payload = ['idDiaFestivo' => $validated['idDiaFestivo']];

            if (isset($validated['agrupaciones'])) {
                $payload['agrupaciones'] = $validated['agrupaciones'];
            }

            if (isset($validated['usuarios'])) {
                $payload['usuarios'] = $validated['usuarios'];
            }

            if (empty($payload['agrupaciones']) && empty($payload['usuarios'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Se requiere al menos agrupaciones o usuarios para eliminar'
                ], 422);
            }

            Log::info('Eliminando relaciones de día festivo:', $payload);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/diasfestivos/relacion', $payload);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Relaciones eliminadas correctamente',
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar relaciones: ' . $response->body()
            ], $response->status());
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error de validación',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Error en eliminarRelaciones:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    public function getDiasFestivosYear()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/diasfestivos/year');

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json()
                ]);
            }

            return $this->errorResponse('Error al obtener días festivos del año', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getDiasFestivosYear:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener días festivos del año');
        }
    }

    public function storeDiaFestivo(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $data = $request->all();

            Log::info('Guardando día festivo:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->post($this->apiUrl . '/diasfestivos', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Día festivo guardado correctamente',
                    'data' => $response->json()
                ]);
            }

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al guardar'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en storeDiaFestivo:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al guardar día festivo');
        }
    }

    public function updateDiaFestivo(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $data = $request->all();

            Log::info('Actualizando día festivo:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->patch($this->apiUrl . '/diasfestivos', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Día festivo actualizado correctamente',
                    'data' => $response->json()
                ]);
            }

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al actualizar'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en updateDiaFestivo:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al actualizar día festivo');
        }
    }
    /**
     * Guardar relaciones (asignar usuarios o agrupaciones a un día festivo)
     */
    public function storeRelacion(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $data = $request->all();

            Log::info('Guardando relaciones:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->post($this->apiUrl . '/diasfestivos/relacion', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Relaciones guardadas correctamente',
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al guardar relaciones: ' . $response->body()
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en storeRelacion:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al guardar relaciones');
        }
    }

    /**
     * Eliminar género de un día festivo
     * PATCH /diasfestivos/baja-genero
     */
    public function eliminarGenero(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $validated = $request->validate([
                'idDiaFestivo' => 'required|integer',
                'genero' => 'required|integer|in:0,1,2,3' // 0 para eliminar, 1,2,3 para los géneros
            ]);

            Log::info('Eliminando género de día festivo:', [
                'idDiaFestivo' => $validated['idDiaFestivo'],
                'genero' => $validated['genero']
            ]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/diasfestivos/baja', [
                    'idDiaFestivo' => $validated['idDiaFestivo'],
                    'genero' => $validated['genero']
                ]);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Género eliminado correctamente'
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar género: ' . $response->body()
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en eliminarGenero:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    public function index()
    {
        return view('configuracion.diasfestivos.index');
    }

    private function getToken()
    {
        $token = Session::get('Token_JWT');
        return $token ? str_replace('Bearer ', '', $token) : null;
    }

    private function unauthorizedResponse()
    {
        return response()->json([
            'success' => false,
            'message' => 'Sesión no válida o expirada'
        ], 401);
    }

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
}
