<?php

namespace App\Http\Controllers\Cargas;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;
use Illuminate\Support\Facades\Validator;

class PermisoMasivoController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';

    /**
     * Vista para cargas masivas de permisos
     */
    public function index()
    {
        return view('solicitudes.permisos-masivo');
    }

    /**
     * Carga masiva de permisos (creación)
     * POST /solicitudes/permisos/masivo
     */
    public function storeMasivo(Request $request)
    {
        try {
            // Aumentar el tiempo máximo de ejecución
            set_time_limit(0);

            // Validar campos requeridos
            $validator = Validator::make($request->all(), [
                'numeroEmpleado' => 'required|string',
                'clavePermiso' => 'required|string',
                'fechaDesde' => 'required|string',
                'fechaHasta' => 'required|string',
                'comentarios' => 'nullable|string|max:500'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Error de validación',
                    'errors' => $validator->errors()
                ], 422);
            }

            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Preparar datos para la API (enviar tal cual como texto)
            $data = [
                'numeroEmpleado' => $request->numeroEmpleado,
                'clavePermiso' => $request->clavePermiso,
                'fechaDesde' => $request->fechaDesde,
                'fechaHasta' => $request->fechaHasta,
                'comentarios' => $request->comentarios ?? 'CARGA MASIVA'
            ];

            Log::info('Carga masiva de permiso:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->post($this->apiUrl . '/solicitudes/permisos/masivo', $data);

            if ($response->successful()) {
                $data = $response->json();

                return response()->json([
                    'success' => true,
                    'message' => 'Permiso creado exitosamente',
                    'data' => $data
                ]);
            }

            // Manejar errores específicos
            if ($response->status() == 404) {
                return response()->json([
                    'success' => false,
                    'message' => 'Empleado o permiso no encontrado'
                ], 404);
            }

            if ($response->status() == 409) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ya existe un permiso para este período'
                ], 409);
            }

            return $this->errorResponse('Error al crear permiso masivo', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en storeMasivo:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al crear permiso masivo');
        }
    }

    /**
     * Carga masiva de bajas de permisos
     * PATCH /solicitudes/permisos/masivo/baja
     */
    public function deleteMasivo(Request $request)
    {
        try {
            // Aumentar el tiempo máximo de ejecución
            set_time_limit(0);

            // Validar campos requeridos
            $validator = Validator::make($request->all(), [
                'numeroEmpleado' => 'required|string',
                'clavePermiso' => 'required|string',
                'fechaDesde' => 'required|string',
                'fechaHasta' => 'required|string'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Error de validación',
                    'errors' => $validator->errors()
                ], 422);
            }

            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Preparar datos para la API
            $data = [
                'numeroEmpleado' => $request->numeroEmpleado,
                'clavePermiso' => $request->clavePermiso,
                'fechaDesde' => $request->fechaDesde,
                'fechaHasta' => $request->fechaHasta
            ];

            Log::info('Baja masiva de permiso:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->patch($this->apiUrl . '/solicitudes/permisos/masivo/baja', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Permiso eliminado/cancelado exitosamente'
                ]);
            }

            // Manejar errores específicos
            if ($response->status() == 404) {
                return response()->json([
                    'success' => false,
                    'message' => 'No se encontró el permiso especificado'
                ], 404);
            }

            return $this->errorResponse('Error al eliminar permiso masivo', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en deleteMasivo:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al eliminar permiso masivo');
        }
    }

    /**
     * Carga masiva de múltiples permisos (opcional - para procesar archivos)
     * POST /solicitudes/permisos/masivo/multiple
     */
    public function storeMultipleMasivo(Request $request)
    {
        try {
            // Aumentar el tiempo máximo de ejecución
            set_time_limit(0);

            // Validar que sea un array de permisos
            $validator = Validator::make($request->all(), [
                'permisos' => 'required|array',
                'permisos.*.numeroEmpleado' => 'required|string',
                'permisos.*.clavePermiso' => 'required|string',
                'permisos.*.fechaDesde' => 'required|string',
                'permisos.*.fechaHasta' => 'required|string',
                'permisos.*.comentarios' => 'nullable|string'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Error de validación',
                    'errors' => $validator->errors()
                ], 422);
            }

            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $resultados = [];
            $errores = [];

            // Procesar cada permiso individualmente
            foreach ($request->permisos as $index => $permiso) {
                try {
                    $data = [
                        'numeroEmpleado' => $permiso['numeroEmpleado'],
                        'clavePermiso' => $permiso['clavePermiso'],
                        'fechaDesde' => $permiso['fechaDesde'],
                        'fechaHasta' => $permiso['fechaHasta'],
                        'comentarios' => $permiso['comentarios'] ?? 'CARGA MASIVA'
                    ];

                    $response = Http::withHeaders([
                        'Authorization' => 'Bearer ' . $token,
                        'Accept' => 'application/json',
                        'Content-Type' => 'application/json'
                    ])
                        ->post($this->apiUrl . '/solicitudes/permisos/masivo', $data);

                    if ($response->successful()) {
                        $resultados[] = [
                            'index' => $index,
                            'success' => true,
                            'data' => $response->json(),
                            'empleado' => $permiso['numeroEmpleado']
                        ];
                    } else {
                        $errores[] = [
                            'index' => $index,
                            'empleado' => $permiso['numeroEmpleado'],
                            'error' => 'Error HTTP: ' . $response->status()
                        ];
                    }
                } catch (\Exception $e) {
                    $errores[] = [
                        'index' => $index,
                        'empleado' => $permiso['numeroEmpleado'],
                        'error' => $e->getMessage()
                    ];
                }
            }

            return response()->json([
                'success' => true,
                'message' => 'Procesamiento completado',
                'total' => count($request->permisos),
                'exitosos' => count($resultados),
                'fallidos' => count($errores),
                'resultados' => $resultados,
                'errores' => $errores
            ]);
        } catch (\Exception $e) {
            Log::error('Error en storeMultipleMasivo:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al procesar permisos masivos');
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
