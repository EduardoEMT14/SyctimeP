<?php

namespace App\Http\Controllers\Configuracion;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class VacacionController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    /**
     * Obtener todas las configuraciones de vacaciones
     * GET /vacaciones
     */
    public function getVacaciones()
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
                ->get($this->apiUrl . '/vacaciones');

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json()
                ]);
            }

            return $this->errorResponse('Error al obtener vacaciones', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getVacaciones:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener vacaciones');
        }
    }

    /**
     * Guardar nueva configuración de vacaciones
     * POST /vacaciones
     */
    public function storeVacacion(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $data = [
                'clave' => $request->clave,
                'descripcion' => $request->descripcion,
                'razonSocial' => $request->razonSocial,
                'configuracion' => $request->configuracion ?? []
            ];

            Log::info('Guardando vacación:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->post($this->apiUrl . '/vacaciones', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Configuración guardada correctamente',
                    'data' => $response->json()
                ]);
            }

            Log::error('Error al guardar vacación:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al guardar: ' . $response->body()
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en storeVacacion:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Actualizar SOLO datos básicos de vacaciones
     * PATCH /vacaciones
     */
    public function updateVacacion(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Validar ID
            if (!$request->has('IdVacaciones') || !$request->IdVacaciones) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID de vacaciones requerido'
                ], 422);
            }
            
            // SOLO datos básicos, SIN configuracion
            $data = [
                'IdVacaciones' => (int) $request->IdVacaciones,
            ];
            
            // Agregar solo los campos que vienen en la request
            if ($request->has('clave')) {
                $data['clave'] = $request->clave;
            }
            
            if ($request->has('descripcion')) {
                $data['descripcion'] = $request->descripcion;
            }
            
            if ($request->has('razonSocialId')) {
                $data['razonSocial'] = ['id' => (int) $request->razonSocialId];
            } elseif ($request->has('razonSocial')) {
                $data['razonSocial'] = $request->razonSocial;
            }
            
            if ($request->has('estatus')) {
                $data['estatus'] = (bool) $request->estatus;
            }

            // IMPORTANTE: NO incluir configuracion aquí

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/vacaciones', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Datos básicos actualizados correctamente',
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar datos básicos: ' . $response->body()
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en updateVacacion:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Actualizar configuraciones existentes
     * PATCH /vacaciones/config
     */
    public function updateConfiguracion(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Validar ID
            if (!$request->has('IdVacaciones') || !$request->IdVacaciones) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID de vacaciones requerido'
                ], 422);
            }

            // Validar que hay configuraciones
            if (!$request->has('configuracion') || empty($request->configuracion)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Configuraciones requeridas'
                ], 422);
            }

            $data = [
                'IdVacaciones' => (int) $request->IdVacaciones,
                'configuracion' => $request->configuracion
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->patch($this->apiUrl . '/vacaciones/config', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Configuraciones actualizadas correctamente',
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar configuraciones: ' . $response->body()
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en updateConfiguracion:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Agregar nuevas configuraciones
     * POST /vacaciones/config
     */
    public function storeConfiguracion(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Validar ID
            if (!$request->has('IdVacaciones') || !$request->IdVacaciones) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID de vacaciones requerido'
                ], 422);
            }

            // Validar que hay configuraciones
            if (!$request->has('configuracion') || empty($request->configuracion)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Configuraciones requeridas'
                ], 422);
            }

            $data = [
                'IdVacaciones' => (int) $request->IdVacaciones,
                'configuracion' => $request->configuracion
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->post($this->apiUrl . '/vacaciones/config', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Configuraciones agregadas correctamente',
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al agregar configuraciones: ' . $response->body()
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en storeConfiguracion:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Eliminar configuración de vacaciones
     * DELETE /vacaciones
     */
    public function deleteVacacion(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Validar ID
            if (!$request->has('IdVacaciones') || !$request->IdVacaciones) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID de vacaciones requerido'
                ], 422);
            }

            $data = [
                'IdVacaciones' => (int) $request->IdVacaciones
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->delete($this->apiUrl . '/vacaciones', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Configuración eliminada correctamente'
                ]);
            }

            return $this->errorResponse('Error al eliminar configuración', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en deleteVacacion:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al eliminar configuración');
        }
    }

    /**
     * Obtener configuración de vacaciones por ID
     * GET /vacaciones/{id}
     */
    public function getVacacionById($id)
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
                ->get($this->apiUrl . '/vacaciones/' . $id);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Configuración no encontrada'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getVacacionById:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener configuración');
        }
    }

    /**
     * Método legacy para compatibilidad (redirige a storeConfiguracion)
     */
    public function addConfiguracion(Request $request)
    {
        return $this->storeConfiguracion($request);
    }

    /**
     * Vista para listar configuraciones de vacaciones
     */
    public function index()
    {
        return view('configuracion.vacaciones.index');
    }

    /**
     * Vista para crear nueva configuración
     */
    public function create()
    {
        return view('configuracion.vacaciones.create');
    }

    /**
     * Vista para editar configuración
     */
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
                ->get($this->apiUrl . '/vacaciones/' . $id);

            if (!$response->successful()) {
                return redirect()->route('configuracion.vacaciones.index')
                    ->with('error', 'Error al cargar configuración');
            }

            return view('configuracion.vacaciones.edit', [
                'vacacion' => (object) $response->json()
            ]);
        } catch (\Exception $e) {
            Log::error('Error en edit:', ['error' => $e->getMessage()]);
            return redirect()->route('configuracion.vacaciones.index')
                ->with('error', 'Error de conexión');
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