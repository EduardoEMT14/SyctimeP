<?php

namespace App\Http\Controllers\Prenomina;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class SolicitudController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    /**
     * Vista para solicitudes
     */
    public function index()
    {
        return view('prenomina.solicitudes.index');
    }

    /**
     * Obtener solicitudes con paginación para DataTable (Server Side)
     * GET /solicitudes/todas
     */
    public function getSolicitudes(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            if (!$request->has('inicio') || !$request->inicio || !$request->has('fin') || !$request->fin) {
                return response()->json([
                    'datos' => [],
                    'paginaActual' => 0,
                    'totalRegistros' => 0,
                    'totalPaginas' => 0,
                    'esUltima' => true
                ]);
            }

            // Obtener parámetros de paginación
            $start = intval($request->input('start', 0));
            $length = intval($request->input('length', 10));

            // Si viene size del frontend, usarlo, si no, usar length
            $size = $request->has('size') ? intval($request->size) : $length;
            $page = $request->has('page') ? intval($request->page) : ($length > 0 ? floor($start / $length) : 0);

            $search = $request->input('search', '');
            $searchValue = '';
            if (is_array($search) && isset($search['value'])) {
                $searchValue = $search['value'];
            } elseif (is_string($search)) {
                $searchValue = $search;
            }

            $params = [
                'page' => $page,
                'size' => $size,
                'inicio' => $request->inicio,
                'fin' => $request->fin
            ];

            if (!empty($searchValue)) {
                $params['filtro'] = $searchValue;
            }

            if ($request->has('empleado') && !empty($request->empleado) && $request->empleado !== 'todos') {
                $params['idPersona'] = (int) $request->empleado;
            }

            if ($request->has('estado') && !empty($request->estado) && $request->estado !== 'todos') {
                $params['estado'] = (int) $request->estado;
            }

            $tieneFiltroTexto = !empty($searchValue);
            $tienePersona = $request->has('empleado') && !empty($request->empleado) && $request->empleado !== 'todos';
            $tieneAgrupaciones = $request->has('idsAgrupaciones') && !empty($request->idsAgrupaciones);

            $endpoint = '/solicitudes/administrador';

            if ($tieneAgrupaciones) {
                $endpoint = '/solicitudes/permisos/agrupaciones';
            } elseif ($tieneFiltroTexto) {
                $endpoint = '/solicitudes/permisos/filtros';
            } elseif ($tienePersona) {
                $endpoint = '/solicitudes/permisos/persona';
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . $endpoint, $params);

            if (!$response->successful()) {
                return response()->json([
                    'datos' => [],
                    'paginaActual' => 0,
                    'totalRegistros' => 0,
                    'totalPaginas' => 0,
                    'esUltima' => true
                ]);
            }

            $data = $response->json();

            return response()->json([
                'datos' => $data['datos'] ?? [],
                'paginaActual' => $data['paginaActual'] ?? 0,
                'totalRegistros' => $data['totalRegistros'] ?? 0,
                'totalPaginas' => $data['totalPaginas'] ?? 0,
                'esUltima' => $data['esUltima'] ?? true
            ]);
        } catch (\Exception $e) {
            Log::error('Error en getSolicitudes:', ['error' => $e->getMessage()]);
            return response()->json([
                'datos' => [],
                'paginaActual' => 0,
                'totalRegistros' => 0,
                'totalPaginas' => 0,
                'esUltima' => true
            ]);
        }
    }

    /**
     * Obtener una solicitud específica por ID
     * GET /solicitudes/permiso/{id}
     */
    public function getSolicitudById($id)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            Log::info('Obteniendo solicitud por ID:', ['id' => $id]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->get($this->apiUrl . '/solicitudes/permisos/' . $id);

            if ($response->successful()) {
                $item = $response->json();
                $solicitante = $item['solicitante'] ?? [];
                $permiso = $item['permiso'] ?? [];
                $usuarioAutorizo = $item['usuarioAutorizo'] ?? [];

                $dias = $this->calcularDias($item['fechaDesde'] ?? null, $item['fechaHasta'] ?? null);

                return response()->json([
                    'success' => true,
                    'data' => [
                        'idSolicitudPermisos' => $item['idSolicitudPermisos'] ?? null,
                        'solicitante' => [
                            'idPersona' => $solicitante['idPersona'] ?? null,
                            'usuario' => $solicitante['usuario'] ?? 'Sin usuario',
                            'nombre' => $solicitante['nombre'] ?? 'Sin nombre',
                            'numeroEmpleado' => $solicitante['numeroEmpleado'] ?? ''
                        ],
                        'permiso' => [
                            'idPermiso' => $permiso['idPermiso'] ?? null,
                            'nombre' => $permiso['nombre'] ?? 'Sin tipo',
                            'claveConcepto' => $permiso['claveConcepto'] ?? ''
                        ],
                        'fechaDesde' => $item['fechaDesde'] ?? '',
                        'fechaHasta' => $item['fechaHasta'] ?? '',
                        'cantidad' => $dias,
                        'estado' => $item['estado'] ?? 0,
                        'textoEstado' => $this->getEstadoTexto($item['estado'] ?? 0),
                        'usuarioAutorizo' => $usuarioAutorizo['nombre'] ?? null,
                        'fechaAutorizacion' => $item['fechaAutorizacion'] ?? null,
                        'comentario' => $item['comentario'] ?? null
                    ]
                ]);
            }

            return $this->errorResponse('Error al obtener solicitud', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getSolicitudById:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener solicitud');
        }
    }

    /**
     * Cambiar estado de una solicitud de permiso
     * PATCH /solicitudes/permisos/cambio_estado
     */
    public function cambiarEstadoSolicitud(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Validar datos requeridos
            if (!$request->has('idSolicitud') || !$request->idSolicitud) {
                return response()->json([
                    'success' => false,
                    'message' => 'El ID de la solicitud es requerido'
                ], 422);
            }

            if (!$request->has('estado') || $request->estado === null) {
                return response()->json([
                    'success' => false,
                    'message' => 'El estado es requerido'
                ], 422);
            }

            $data = [
                'idSolicitud' => (int) $request->idSolicitud,
                'estado' => (int) $request->estado
            ];

            Log::info('Cambiando estado de solicitud:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/solicitudes/permisos/cambio_estado', $data);

            if ($response->successful()) {
                $result = $response->json();
                return response()->json([
                    'success' => true,
                    'message' => $result['mensaje'] ?? 'Estado actualizado correctamente',
                    'data' => $result
                ]);
            }

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al cambiar estado'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en cambiarEstadoSolicitud:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener solicitudes de permisos pendientes de autorizar
     * GET /solicitudes/permisos/por_autorizar
     */
    public function getPermisosPorAutorizar()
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
                ->get($this->apiUrl . '/solicitudes/permisos/por_autorizar');

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return $this->errorResponse('Error al obtener solicitudes pendientes', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getPermisosPorAutorizar:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener solicitudes pendientes');
        }
    }

    /**
     * Obtener permisos disponibles para solicitar
     * GET /solicitudes/permisos/disponibles
     */
    public function getPermisosDisponibles()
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
                ->get($this->apiUrl . '/solicitudes/permisos/disponibles');

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return $this->errorResponse('Error al obtener permisos disponibles', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getPermisosDisponibles:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener permisos disponibles');
        }
    }

    /**
     * Obtener mis solicitudes de permisos
     * GET /solicitudes/permisos/las_mias
     */
    public function getMisPermisos()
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
                ->get($this->apiUrl . '/solicitudes/permisos/las_mias');

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return $this->errorResponse('Error al obtener mis solicitudes', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getMisPermisos:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener mis solicitudes');
        }
    }

    /**
     * Obtener estados de solicitudes
     * GET /solicitudes/permisos/estados
     */
    public function getEstadosSolicitudes()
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
                ->get($this->apiUrl . '/solicitudes/permisos/estados');

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return $this->errorResponse('Error al obtener estados', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getEstadosSolicitudes:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener estados');
        }
    }

    /**
     * Crear nueva solicitud de permiso
     * POST /solicitudes/permiso
     */
    public function storePermiso(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $data = [
                'idPersona' => (int) $request->idPersona,
                'idPermiso' => (int) $request->idPermiso,
                'fechaDesde' => $request->fechaDesde,
                'fechaHasta' => $request->fechaHasta
            ];

            if ($request->has('comentario')) {
                $data['comentario'] = $request->comentario;
            }

            Log::info('Creando solicitud de permiso:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->post($this->apiUrl . '/solicitudes/permisos', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Solicitud creada correctamente',
                    'data' => $response->json()
                ]);
            }

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al crear solicitud'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en storePermiso:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    public function updatePermiso(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Validar datos requeridos
            if (!$request->has('idSolicitud') || !$request->idSolicitud) {
                return response()->json([
                    'success' => false,
                    'message' => 'El ID de la solicitud es requerido'
                ], 422);
            }

            if (!$request->has('idPersona') || !$request->idPersona) {
                return response()->json([
                    'success' => false,
                    'message' => 'El ID de la persona es requerido'
                ], 422);
            }

            if (!$request->has('idPermiso') || !$request->idPermiso) {
                return response()->json([
                    'success' => false,
                    'message' => 'El ID del permiso es requerido'
                ], 422);
            }

            if (!$request->has('fechaDesde') || !$request->fechaDesde) {
                return response()->json([
                    'success' => false,
                    'message' => 'La fecha desde es requerida'
                ], 422);
            }

            if (!$request->has('fechaHasta') || !$request->fechaHasta) {
                return response()->json([
                    'success' => false,
                    'message' => 'La fecha hasta es requerida'
                ], 422);
            }

            $data = [
                'idSolicitud' => (int) $request->idSolicitud,
                'idPersona' => (int) $request->idPersona,
                'idPermiso' => (int) $request->idPermiso,
                'fechaDesde' => $request->fechaDesde,
                'fechaHasta' => $request->fechaHasta
            ];

            Log::info('Actualizando solicitud de permiso (edición):', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/solicitudes/permisos', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Solicitud actualizada correctamente',
                    'data' => $response->json()
                ]);
            }

            $errorData = $response->json();
            $status = $response->status();

            if ($status === 422) {
                return response()->json([
                    'success' => false,
                    'message' => $errorData['mensaje'] ?? 'No se puede modificar la solicitud'
                ], $status);
            }

            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al actualizar solicitud'
            ], $status);
        } catch (\Exception $e) {
            Log::error('Error en updatePermiso:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }
    /**
     * Obtener días disponibles de vacaciones
     * GET /solicitudes/vacaciones/disponible
     */
    public function getVacacionesDisponibles()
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
                ->get($this->apiUrl . '/solicitudes/vacaciones/disponible');

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return $this->errorResponse('Error al obtener días disponibles', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getVacacionesDisponibles:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener días disponibles');
        }
    }

    /**
     * Obtener solicitudes de vacaciones pendientes
     * GET /solicitudes/vacaciones/por_autorizar
     */
    public function getVacacionesPorAutorizar()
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
                ->get($this->apiUrl . '/solicitudes/vacaciones/por_autorizar');

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return $this->errorResponse('Error al obtener solicitudes de vacaciones', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getVacacionesPorAutorizar:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener solicitudes de vacaciones');
        }
    }

    /**
     * Obtener mis solicitudes de vacaciones
     * GET /solicitudes/vacaciones/las_mias
     */
    public function getMisVacaciones()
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
                ->get($this->apiUrl . '/solicitudes/vacaciones/las_mias');

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return $this->errorResponse('Error al obtener mis solicitudes de vacaciones', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getMisVacaciones:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener mis solicitudes de vacaciones');
        }
    }

    /**
     * Crear solicitud de vacaciones
     * POST /solicitudes/vacaciones
     */
    public function storeVacacion(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $data = [
                'fechaDesde' => $request->fechaDesde,
                'fechaHasta' => $request->fechaHasta
            ];

            if ($request->has('comentario')) {
                $data['comentario'] = $request->comentario;
            }

            Log::info('Creando solicitud de vacaciones:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->post($this->apiUrl . '/solicitudes/vacaciones', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Solicitud de vacaciones creada correctamente',
                    'data' => $response->json()
                ]);
            }

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al crear solicitud de vacaciones'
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
     * Actualizar solicitud de vacaciones
     * PATCH /solicitudes/vacaciones
     */
    public function updateVacacion(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $data = [];

            if ($request->has('idSolicitudVacaciones')) {
                $data['idSolicitudVacaciones'] = (int) $request->idSolicitudVacaciones;
            }

            if ($request->has('estado')) {
                $data['estado'] = $request->estado;
            }

            if ($request->has('comentario')) {
                $data['comentario'] = $request->comentario;
            }

            if ($request->has('fechaDesde')) {
                $data['fechaDesde'] = $request->fechaDesde;
            }

            if ($request->has('fechaHasta')) {
                $data['fechaHasta'] = $request->fechaHasta;
            }

            if (empty($data)) {
                return response()->json([
                    'success' => false,
                    'message' => 'No hay datos para actualizar'
                ], 400);
            }

            Log::info('Actualizando solicitud de vacaciones:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/solicitudes/vacaciones', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Solicitud de vacaciones actualizada correctamente',
                    'data' => $response->json()
                ]);
            }

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al actualizar solicitud de vacaciones'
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
     * Calcular días entre dos fechas
     */
    private function calcularDias($fechaDesde, $fechaHasta)
    {
        if (!$fechaDesde || !$fechaHasta) return 0;
        $desde = new \DateTime($fechaDesde);
        $hasta = new \DateTime($fechaHasta);
        $diff = $desde->diff($hasta);
        return $diff->days + 1;
    }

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
     * Obtener solicitudes por persona
     * GET /solicitudes/permisos/persona
     */
    public function getSolicitudesByPersona(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // 👇 PRIORIZAR EL SIZE QUE VIENE DEL FRONTEND
            $size = $request->has('size') ? intval($request->size) : 10;
            $page = $request->has('page') ? intval($request->page) : 0;

            $params = [
                'page' => $page,
                'size' => $size,
                'inicio' => $request->get('inicio'),
                'fin' => $request->get('fin'),
                'idPersona' => $request->get('idPersona')
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/solicitudes/permisos/persona', $params);

            if ($response->successful()) {
                $data = $response->json();
                return response()->json([
                    'datos' => $data['datos'] ?? [],
                    'paginaActual' => $data['paginaActual'] ?? 0,
                    'totalRegistros' => $data['totalRegistros'] ?? 0,
                    'totalPaginas' => $data['totalPaginas'] ?? 0,
                    'esUltima' => $data['esUltima'] ?? true
                ]);
            }

            return response()->json([
                'datos' => [],
                'paginaActual' => 0,
                'totalRegistros' => 0,
                'totalPaginas' => 0,
                'esUltima' => true
            ]);
        } catch (\Exception $e) {
            Log::error('Error:', ['error' => $e->getMessage()]);
            return response()->json([
                'datos' => [],
                'paginaActual' => 0,
                'totalRegistros' => 0,
                'totalPaginas' => 0,
                'esUltima' => true
            ]);
        }
    }

    /**
     * Obtener solicitudes por filtro (búsqueda)
     * GET /solicitudes/permisos/filtros
     */
    public function getSolicitudesByFiltro(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // 👇 PRIORIZAR EL SIZE QUE VIENE DEL FRONTEND
            $size = $request->has('size') ? intval($request->size) : 10;
            $page = $request->has('page') ? intval($request->page) : 0;

            $params = [
                'page' => $page,
                'size' => $size,
                'inicio' => $request->get('inicio'),
                'fin' => $request->get('fin'),
                'filtro' => $request->get('filtro')
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/solicitudes/permisos/filtros', $params);

            if ($response->successful()) {
                $data = $response->json();
                return response()->json([
                    'datos' => $data['datos'] ?? [],
                    'paginaActual' => $data['paginaActual'] ?? 0,
                    'totalRegistros' => $data['totalRegistros'] ?? 0,
                    'totalPaginas' => $data['totalPaginas'] ?? 0,
                    'esUltima' => $data['esUltima'] ?? true
                ]);
            }

            return response()->json([
                'datos' => [],
                'paginaActual' => 0,
                'totalRegistros' => 0,
                'totalPaginas' => 0,
                'esUltima' => true
            ]);
        } catch (\Exception $e) {
            Log::error('Error:', ['error' => $e->getMessage()]);
            return response()->json([
                'datos' => [],
                'paginaActual' => 0,
                'totalRegistros' => 0,
                'totalPaginas' => 0,
                'esUltima' => true
            ]);
        }
    }

    /**
     * Obtener solicitudes por agrupaciones
     * GET /solicitudes/permisos/agrupaciones
     */
    public function getSolicitudesByAgrupaciones(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // 👇 PRIORIZAR EL SIZE QUE VIENE DEL FRONTEND
            $size = $request->has('size') ? intval($request->size) : 10;
            $page = $request->has('page') ? intval($request->page) : 0;

            // Si viene start y length, calcular página (para compatibilidad con DataTable)
            if ($request->has('start') && $request->has('length') && !$request->has('page')) {
                $start = intval($request->start);
                $length = intval($request->length);
                $page = $length > 0 ? floor($start / $length) : 0;
                $size = $length;
            }

            $url = $this->apiUrl . '/solicitudes/permisos/agrupaciones?';
            $url .= "page=" . $page;
            $url .= "&size=" . $size;  // 👈 USAR EL SIZE CORRECTO
            $url .= "&inicio=" . urlencode($request->input('inicio'));
            $url .= "&fin=" . urlencode($request->input('fin'));

            $idsAgrupaciones = $request->input('idsAgrupaciones');
            if (!empty($idsAgrupaciones) && is_array($idsAgrupaciones)) {
                foreach ($idsAgrupaciones as $id) {
                    $url .= "&idsAgrupaciones=" . (int) $id;
                }
            }

            Log::info('URL exportación agrupaciones:', ['url' => $url, 'size_enviado' => $size]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($url);

            if ($response->successful()) {
                $data = $response->json();
                return response()->json([
                    'datos' => $data['datos'] ?? [],
                    'paginaActual' => $data['paginaActual'] ?? 0,
                    'totalRegistros' => $data['totalRegistros'] ?? 0,
                    'totalPaginas' => $data['totalPaginas'] ?? 0,
                    'esUltima' => $data['esUltima'] ?? true
                ]);
            }

            return response()->json([
                'datos' => [],
                'paginaActual' => 0,
                'totalRegistros' => 0,
                'totalPaginas' => 0,
                'esUltima' => true
            ]);
        } catch (\Exception $e) {
            Log::error('Error:', ['error' => $e->getMessage()]);
            return response()->json([
                'datos' => [],
                'paginaActual' => 0,
                'totalRegistros' => 0,
                'totalPaginas' => 0,
                'esUltima' => true
            ]);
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
