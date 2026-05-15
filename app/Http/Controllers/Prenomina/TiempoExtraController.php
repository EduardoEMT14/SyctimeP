<?php

namespace App\Http\Controllers\Prenomina;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class TiempoExtraController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    /**
     * Vista para tiempo extra
     */
    public function index()
    {
        return view('prenomina.tiempoextra.index');
    }

    /**
     * Obtener registros de tiempo extra por usuario
     * GET /tiempoextra/usuario
     */
    public function getTiempoExtraByUsuario(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            if (!$request->has('inicio') || !$request->inicio) {
                return response()->json([
                    'success' => false,
                    'message' => 'La fecha de inicio es requerida'
                ], 422);
            }

            // Usar size y page del frontend
            $size = $request->has('size') ? intval($request->size) : $request->get('size', 20);
            $page = $request->has('page') ? intval($request->page) : $request->get('page', 0);

            // Construir URL manualmente
            $url = $this->apiUrl . '/tiempoextra/usuario?';
            $url .= "page=" . $page;
            $url .= "&size=" . $size;
            $url .= "&inicio=" . urlencode($request->inicio);

            if ($request->has('fin') && $request->fin) {
                $url .= "&fin=" . urlencode($request->fin);
            }

            if ($request->has('idUsuario') && $request->idUsuario) {
                $url .= "&idUsuario=" . (int) $request->idUsuario;
            }

            if ($request->has('estatusABuscar') && $request->estatusABuscar) {
                $url .= "&estatusABuscar=" . urlencode($request->estatusABuscar);
            }

            Log::info('Obteniendo tiempo extra por usuario - URL:', ['url' => $url]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->get($url);

            if ($response->successful()) {
                $data = $response->json();
                $datos = $data['datos'] ?? [];
                $paginaActual = $data['paginaActual'] ?? 0;
                $totalRegistros = $data['totalRegistros'] ?? 0;
                $totalPaginas = $data['totalPaginas'] ?? 1;
                $esUltima = $data['esUltima'] ?? true;

                // Transformar los datos
                $datosTransformados = array_map(function ($item) {
                    $persona = $item['persona'] ?? [];

                    return [
                        'idTiempoExt' => $item['idTiempoExt'] ?? null,
                        'idPersona' => $persona['idPersona'] ?? null,
                        'usuario' => $persona['usuario'] ?? 'Sin usuario',
                        'nombre' => $persona['nombre'] ?? 'Sin nombre',
                        'numeroEmpleado' => $persona['numeroEmpleado'] ?? '',
                        'fecha' => $item['fecha'] ?? '',
                        'tiempoExtra' => $item['tiempoExtra'] ?? '00:00:00',
                        'horasExt' => $item['horasExt'] ?? 0,
                        'estado' => $item['estado'] ?? 1,
                        'textoEstado' => $this->getEstadoTexto($item['estado'] ?? 1),
                        'agrupaciones' => $item['agrupaciones'] ?? []
                    ];
                }, $datos);

                return response()->json([
                    'success' => true,
                    'data' => $datosTransformados,
                    'paginaActual' => $paginaActual,
                    'totalRegistros' => $totalRegistros,
                    'totalPaginas' => $totalPaginas,
                    'esUltima' => $esUltima
                ]);
            }

            Log::error('Error API tiempoextra/usuario:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return $this->errorResponse('Error al obtener tiempo extra', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getTiempoExtraByUsuario:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener tiempo extra');
        }
    }

    /**
     * Obtener registros de tiempo extra por agrupaciones
     * GET /tiempoextra/agrupaciones
     */
    public function getTiempoExtraByAgrupaciones(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            if (!$request->has('inicio') || !$request->inicio) {
                return response()->json([
                    'success' => false,
                    'message' => 'La fecha de inicio es requerida'
                ], 422);
            }

            // Usar size y page del frontend
            $size = $request->has('size') ? intval($request->size) : $request->get('size', 20);
            $page = $request->has('page') ? intval($request->page) : $request->get('page', 0);

            // Construir URL manualmente
            $url = $this->apiUrl . '/tiempoextra/agrupaciones?';
            $url .= "page=" . $page;
            $url .= "&size=" . $size;
            $url .= "&inicio=" . urlencode($request->inicio);

            if ($request->has('fin') && $request->fin) {
                $url .= "&fin=" . urlencode($request->fin);
            }

            if ($request->has('estatusABuscar') && $request->estatusABuscar) {
                $url .= "&estatusABuscar=" . urlencode($request->estatusABuscar);
            }

            // Agregar idsAgrupaciones sin corchetes
            if ($request->has('idsAgrupaciones') && !empty($request->idsAgrupaciones)) {
                $idsAgrupaciones = $request->idsAgrupaciones;
                if (is_array($idsAgrupaciones)) {
                    foreach ($idsAgrupaciones as $id) {
                        $url .= "&idsAgrupaciones=" . (int) $id;
                    }
                } else {
                    $url .= "&idsAgrupaciones=" . (int) $idsAgrupaciones;
                }
            }

            Log::info('Obteniendo tiempo extra por agrupaciones - URL:', ['url' => $url]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->get($url);

            if ($response->successful()) {
                $data = $response->json();
                $datos = $data['datos'] ?? [];
                $paginaActual = $data['paginaActual'] ?? 0;
                $totalRegistros = $data['totalRegistros'] ?? 0;
                $totalPaginas = $data['totalPaginas'] ?? 1;
                $esUltima = $data['esUltima'] ?? true;

                // Transformar los datos
                $datosTransformados = array_map(function ($item) {
                    $persona = $item['persona'] ?? [];

                    return [
                        'idTiempoExt' => $item['idTiempoExt'] ?? null,
                        'idPersona' => $persona['idPersona'] ?? null,
                        'usuario' => $persona['usuario'] ?? 'Sin usuario',
                        'nombre' => $persona['nombre'] ?? 'Sin nombre',
                        'numeroEmpleado' => $persona['numeroEmpleado'] ?? '',
                        'fecha' => $item['fecha'] ?? '',
                        'tiempoExtra' => $item['tiempoExtra'] ?? '00:00:00',
                        'horasExt' => $item['horasExt'] ?? 0,
                        'estado' => $item['estado'] ?? 1,
                        'textoEstado' => $this->getEstadoTexto($item['estado'] ?? 1),
                        'agrupaciones' => $item['agrupaciones'] ?? []
                    ];
                }, $datos);

                return response()->json([
                    'success' => true,
                    'data' => $datosTransformados,
                    'paginaActual' => $paginaActual,
                    'totalRegistros' => $totalRegistros,
                    'totalPaginas' => $totalPaginas,
                    'esUltima' => $esUltima
                ]);
            }

            Log::error('Error API tiempoextra/agrupaciones:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return $this->errorResponse('Error al obtener tiempo extra', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getTiempoExtraByAgrupaciones:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener tiempo extra');
        }
    }

    /**
     * Obtener un registro de tiempo extra por ID
     * GET /tiempoextra/{id}
     */
    public function getTiempoExtraById($id)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            Log::info('Obteniendo tiempo extra por ID:', ['id' => $id]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->get($this->apiUrl . '/tiempoextra/' . $id);

            if ($response->successful()) {
                $item = $response->json();
                $persona = $item['persona'] ?? [];

                return response()->json([
                    'success' => true,
                    'data' => [
                        'idTiempoExt' => $item['idTiempoExt'] ?? null,
                        'idPersona' => $persona['idPersona'] ?? null,
                        'usuario' => $persona['usuario'] ?? 'Sin usuario',
                        'nombre' => $persona['nombre'] ?? 'Sin nombre',
                        'fecha' => $item['fecha'] ?? '',
                        'tiempoExtra' => $item['tiempoExtra'] ?? '00:00:00',
                        'horasExt' => $item['horasExt'] ?? 0,
                        'estado' => $item['estado'] ?? 1,
                        'textoEstado' => $this->getEstadoTexto($item['estado'] ?? 1),
                        'agrupaciones' => $item['agrupaciones'] ?? []
                    ]
                ]);
            }

            return $this->errorResponse('Error al obtener tiempo extra', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getTiempoExtraById:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener tiempo extra');
        }
    }

    /**
     * Guardar nuevo tiempo extra
     * POST /tiempoextra
     */
    public function storeTiempoExtra(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            if (!$request->has('idPersona') || !$request->idPersona) {
                return response()->json([
                    'success' => false,
                    'message' => 'El usuario es requerido'
                ], 422);
            }

            if (!$request->has('fecha') || !$request->fecha) {
                return response()->json([
                    'success' => false,
                    'message' => 'La fecha es requerida'
                ], 422);
            }

            if (!$request->has('tiempo') || !$request->tiempo) {
                return response()->json([
                    'success' => false,
                    'message' => 'El tiempo extra es requerido'
                ], 422);
            }

            $data = [
                'idPersona' => (int) $request->idPersona,
                'fecha' => $request->fecha,
                'tiempo' => $request->tiempo
            ];

            Log::info('Guardando tiempo extra:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->post($this->apiUrl . '/tiempoextra', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Tiempo extra guardado correctamente',
                    'data' => $response->json()
                ]);
            }

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al guardar tiempo extra'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en storeTiempoExtra:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Actualizar tiempo extra
     * PATCH /tiempoextra
     */
    public function updateTiempoExtra(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            if (!$request->has('idTiempoExt') || !$request->idTiempoExt) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID de tiempo extra requerido'
                ], 422);
            }

            $data = ['idTiempoExt' => (int) $request->idTiempoExt];

            if ($request->has('idPersona') && $request->idPersona) {
                $data['idPersona'] = (int) $request->idPersona;
            }
            if ($request->has('fecha') && $request->fecha) {
                $data['fecha'] = $request->fecha;
            }
            if ($request->has('tiempo') && $request->tiempo) {
                $data['tiempo'] = $request->tiempo;
            }

            Log::info('Actualizando tiempo extra:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/tiempoextra', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Tiempo extra actualizado correctamente',
                    'data' => $response->json()
                ]);
            }

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al actualizar tiempo extra'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en updateTiempoExtra:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Eliminar tiempo extra
     * DELETE /tiempoextra/{id}
     */
    public function deleteTiempoExtra($id)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            Log::info('Eliminando tiempo extra:', ['id' => $id]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->delete($this->apiUrl . '/tiempoextra/' . $id);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Tiempo extra eliminado correctamente'
                ]);
            }

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al eliminar tiempo extra'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en deleteTiempoExtra:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Cambiar estado de tiempo extra (Autorizar/Rechazar)
     * PATCH /tiempoextra/estado
     */
    public function cambiarEstadoTiempoExtra(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            if (!$request->has('idTiempoExt') || !$request->idTiempoExt) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID de tiempo extra requerido'
                ], 422);
            }

            if (!$request->has('estado') || $request->estado === null) {
                return response()->json([
                    'success' => false,
                    'message' => 'El estado es requerido'
                ], 422);
            }

            $data = [
                'idTiempoExt' => (int) $request->idTiempoExt,
                'estado' => (int) $request->estado
            ];

            Log::info('Cambiando estado de tiempo extra:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/tiempoextra/estado', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Estado actualizado correctamente',
                    'data' => $response->json()
                ]);
            }

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al cambiar estado'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en cambiarEstadoTiempoExtra:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Obtener texto del estado
     */
    /**
     * Obtener texto del estado según el código
     */
    private function getEstadoTexto($estado)
    {
        $estados = [
            1 => 'PENDIENTE',
            2 => 'APROBADA',
            3 => 'AUTORIZADA',
            4 => 'CANCELADA',
            5 => 'VENCIDO',
            6 => 'NO AUTORIZADA'
        ];
        return $estados[$estado] ?? 'DESCONOCIDO';
    }

    /**
     * Obtener clase CSS para el estado
     */
    private function getEstadoClass($estado)
    {
        $classes = [
            1 => 'estatus-pendiente',
            2 => 'estatus-aprobada',
            3 => 'estatus-autorizado',
            4 => 'estatus-cancelado',
            5 => 'estatus-vencido',
            6 => 'estatus-no-autorizada'
        ];
        return $classes[$estado] ?? 'estatus-desconocido';
    }

    /**
     * Autorizar/Rechazar tiempo extra
     * PATCH /tiempoextra/autorizacion
     */
    public function autorizacionTiempoExtra(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            if (!$request->has('idTiempoExt') || !$request->idTiempoExt) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID de tiempo extra requerido'
                ], 422);
            }

            if (!$request->has('estado') || $request->estado === null) {
                return response()->json([
                    'success' => false,
                    'message' => 'El estado es requerido'
                ], 422);
            }

            $data = [
                'idTiempoExt' => (int) $request->idTiempoExt,
                'estado' => (int) $request->estado
            ];

            Log::info('Autorizando/Rechazando tiempo extra:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/tiempoextra/autorizacion', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => $request->estado == 3 ? 'Tiempo extra autorizado' : 'Tiempo extra rechazado',
                    'data' => $response->json()
                ]);
            }

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al procesar solicitud'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en autorizacionTiempoExtra:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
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
