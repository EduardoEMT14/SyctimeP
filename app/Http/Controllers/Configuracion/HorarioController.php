<?php

namespace App\Http\Controllers\Configuracion;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class HorarioController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;
    /**
     * Obtener todos los horarios
     * GET /horarios
     */
    public function getHorarios()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->get($this->apiUrl . '/horarios');

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json()
                ]);
            }

            return $this->errorResponse('Error al obtener horarios', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getHorarios:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener horarios');
        }
    }
    /**
     * Guardar nuevo horario
     * POST /horarios
     */
    public function storeHorario(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $data = [
                'nombre' => $request->nombre,
                'horaEntrada' => $request->horaEntrada,
                'horaSalida' => $request->horaSalida,
                'tieneTolerancia' => $request->tieneTolerancia,
                'tiempoTolerancia' => $request->tiempoTolerancia,
                'tieneTiempoExtra' => $request->tieneTiempoExtra,
                'tiempoRedondeo' => $request->tiempoRedondeo,
                'esPoliticaEspecial' => $request->esPoliticaEspecial ?? false,
                'tieneHoraComida' => $request->tieneHoraComida,
                'inicioComida' => $request->inicioComida,
                'finComida' => $request->finComida,
                'tiempoComida' => $request->tiempoComida
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->post($this->apiUrl . '/horarios', $data);

            if ($response->successful()) {
                $responseData = $response->json();
                return response()->json([
                    'success' => true,
                    'message' => 'Horario guardado correctamente',
                    'idPoliticaHorario' => $responseData['idPoliticaHorario'] ?? null
                ]);
            }

            // ✅ Extraer mensaje de error real
            $errorBody = $response->json();
            $mensajeError = $errorBody['mensaje'] ?? 'Error al guardar';
            $detallesError = $errorBody['errores'] ?? [];

            if (!empty($detallesError)) {
                $mensajeError = implode(' | ', $detallesError);
            }

            return response()->json([
                'success' => false,
                'message' => $mensajeError,
                'details' => $detallesError
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en storeHorario:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }
    public function updateHorario(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            if (!$request->has('idPoliticaHorario') || !$request->idPoliticaHorario) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID de horario requerido'
                ], 422);
            }

            $data = [
                'idPoliticaHorario' => $request->idPoliticaHorario,
                'nombre' => $request->nombre,
                'horaEntrada' => $request->horaEntrada,
                'horaSalida' => $request->horaSalida,
                'tieneTolerancia' => $request->tieneTolerancia,
                'tiempoTolerancia' => $request->tiempoTolerancia,
                'tieneTiempoExtra' => $request->tieneTiempoExtra,
                'tiempoRedondeo' => $request->tiempoRedondeo,
                'esPoliticaEspecial' => $request->esPoliticaEspecial ?? false,
                'tieneHoraComida' => $request->tieneHoraComida,
                'inicioComida' => $request->inicioComida,
                'finComida' => $request->finComida,
                'tiempoComida' => $request->tiempoComida
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/horarios', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Horario actualizado correctamente'
                ]);
            }

            // ✅ Extraer mensaje de error real (igual que en storeHorario)
            $errorBody = $response->json();
            $mensajeError = $errorBody['mensaje'] ?? 'Error al actualizar';
            $detallesError = $errorBody['errores'] ?? [];

            if (!empty($detallesError)) {
                $mensajeError = implode(' | ', $detallesError);
            }

            return response()->json([
                'success' => false,
                'message' => $mensajeError,
                'details' => $detallesError
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en updateHorario:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }
    /**
     * Obtener horario por ID
     * GET /horarios/{id}
     */
    public function getHorarioById($id)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Primero obtener todos y filtrar (si no hay endpoint específico)
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->get($this->apiUrl . '/horarios');

            if (!$response->successful()) {
                return $this->errorResponse('Error al obtener horarios', $response->status());
            }

            $horarios = $response->json();
            $horario = collect($horarios)->firstWhere('idPoliticaHorario', (int)$id);

            if ($horario) {
                return response()->json([
                    'success' => true,
                    'data' => $horario
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Horario no encontrado'
            ], 404);
        } catch (\Exception $e) {
            Log::error('Error en getHorarioById:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener horario');
        }
    }
    public function edit($id)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return redirect()->route('login');
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->get($this->apiUrl . '/horarios');

            if (!$response->successful()) {
                return redirect()->route('configuracion.horarios.index')
                    ->with('error', 'Error al cargar horario');
            }

            $horarios = $response->json();
            $horario = collect($horarios)->firstWhere('idPoliticaHorario', (int)$id);

            if (!$horario) {
                return redirect()->route('configuracion.horarios.index')
                    ->with('error', 'Horario no encontrado');
            }

            return view('configuracion.horarios.edit', [
                'horario' => (object) $horario
            ]);
        } catch (\Exception $e) {
            Log::error('Error en edit:', ['error' => $e->getMessage()]);
            return redirect()->route('configuracion.horarios.index')
                ->with('error', 'Error de conexión');
        }
    }
    public function darBajaHorario(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Validar ID
            if (!$request->has('idPoliticaHorario') || !$request->idPoliticaHorario) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID de horario requerido'
                ], 422);
            }

            $data = [
                'idPoliticaHorario' => (int) $request->idPoliticaHorario
            ];

            Log::info('Dando de baja horario:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/horarios/baja', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Horario dado de baja correctamente'
                ]);
            }

            // 🔥 Extraer el mensaje de error
            $errorBody = $response->json();
            $mensajeError = 'Error al dar de baja';

            if ($errorBody) {
                if (isset($errorBody['mensaje'])) {
                    $mensajeError = $errorBody['mensaje'];
                } elseif (isset($errorBody['message'])) {
                    $mensajeError = $errorBody['message'];
                }
            }

            // 🔥 IMPORTANTE: Retornar status 200 para que el frontend procese el mensaje
            return response()->json([
                'success' => false,
                'message' => $mensajeError
            ], 200); // Cambiar $response->status() por 200

        } catch (\Exception $e) {
            Log::error('Error en darBajaHorario:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener token JWT de la sesión
     */
    private function getToken()
    {
        $token = Session::get('Token_JWT');
        return $token ? str_replace('Bearer ', '', $token) : null;
    }

    /**
     * Respuesta para no autorizado
     */
    private function unauthorizedResponse()
    {
        return response()->json([
            'success' => false,
            'message' => 'Sesión no válida o expirada'
        ], 401);
    }

    /**
     * Respuesta para error de API
     */
    private function errorResponse($message, $status)
    {
        return response()->json([
            'success' => false,
            'message' => $message
        ], $status);
    }

    /**
     * Respuesta para error del servidor
     */
    private function serverErrorResponse($message)
    {
        Log::error($message);
        return response()->json([
            'success' => false,
            'message' => 'Error de conexión con el servidor'
        ], 500);
    }
}
