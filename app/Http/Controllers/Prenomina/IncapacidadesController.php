<?php

namespace App\Http\Controllers\Prenomina;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class IncapacidadesController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    /**
     * Vista para incapacidades
     */
    public function index()
    {
        return view('prenomina.incapacidades.index');
    }

    /**
     * Obtener incapacidades por usuario
     * GET /incapacidades/usuario
     */
    public function getIncapacidadesByUsuario(Request $request)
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

            // Construir URL manualmente
            $url = $this->apiUrl . '/incapacidades/usuario?';
            $url .= "inicio=" . urlencode($request->inicio);

            if ($request->has('fin') && $request->fin) {
                $url .= "&fin=" . urlencode($request->fin);
            }

            if ($request->has('idUsuario') && $request->idUsuario) {
                $url .= "&idUsuario=" . (int) $request->idUsuario;
            }

            Log::info('Obteniendo incapacidades por usuario - URL:', ['url' => $url]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->get($url);

            if ($response->successful()) {
                $data = $response->json();

                // La API devuelve un array directamente
                $datos = is_array($data) ? $data : [];

                // Transformar los datos
                $datosTransformados = array_map(function ($item) {
                    $persona = $item['persona'] ?? [];
                    $incapacidad = $item['incapacidad'] ?? [];
                    $responsable = $item['responsable'] ?? [];
                    $agrupaciones = $item['agrupaciones'] ?? [];

                    return [
                        'idIncapacidad' => $item['idIncapacidad'] ?? null,
                        'idPersona' => $persona['idPersona'] ?? null,
                        'usuario' => $persona['usuario'] ?? 'Sin usuario',
                        'nombre' => $persona['nombre'] ?? 'Sin nombre',
                        'numeroEmpleado' => $persona['numeroEmpleado'] ?? '',
                        'folio' => $item['folio'] ?? '',
                        'fechaDesde' => $item['fechaDesde'] ?? '',
                        'fechaHasta' => $item['fechaHasta'] ?? '',
                        'cantidad' => $item['cantidad'] ?? 0,
                        'idTipoIncapacidad' => $incapacidad['id'] ?? null,
                        'incapacidad' => $incapacidad['nombre'] ?? '',
                        'claveIncapacidad' => $incapacidad['clave'] ?? '',
                        'responsable' => $responsable['nombre'] ?? null,
                        'responsableUsuario' => $responsable['usuario'] ?? null,
                        'activo' => true,
                        'agrupaciones' => $agrupaciones
                    ];
                }, $datos);

                return response()->json([
                    'success' => true,
                    'data' => $datosTransformados,
                    'totalRegistros' => count($datosTransformados),
                    'paginaActual' => 0,
                    'totalPaginas' => 1,
                    'esUltima' => true
                ]);
            }

            return $this->errorResponse('Error al obtener incapacidades', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getIncapacidadesByUsuario:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener incapacidades');
        }
    }

    /**
     * Obtener incapacidades por agrupaciones
     * GET /incapacidades/agrupaciones
     */
    public function getIncapacidadesByAgrupaciones(Request $request)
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

            // Construir URL manualmente
            $url = $this->apiUrl . '/incapacidades/agrupaciones?';
            $url .= "inicio=" . urlencode($request->inicio);

            if ($request->has('fin') && $request->fin) {
                $url .= "&fin=" . urlencode($request->fin);
            }

            // Agregar idsAgrupaciones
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

            // Solo agregar page y size si vienen
            if ($request->has('page')) {
                $url .= "&page=" . (int) $request->page;
            }
            if ($request->has('size')) {
                $url .= "&size=" . (int) $request->size;
            }

            Log::info('Obteniendo incapacidades por agrupaciones - URL:', ['url' => $url]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->get($url);

            if ($response->successful()) {
                $data = $response->json();

                if (is_array($data) && !isset($data['datos'])) {
                    return response()->json([
                        'success' => true,
                        'data' => $data,
                        'totalRegistros' => count($data),
                        'paginaActual' => 0,
                        'totalPaginas' => 1,
                        'esUltima' => true
                    ]);
                }

                return response()->json([
                    'success' => true,
                    'data' => $data['datos'] ?? [],
                    'paginaActual' => $data['paginaActual'] ?? 0,
                    'totalRegistros' => $data['totalRegistros'] ?? 0,
                    'totalPaginas' => $data['totalPaginas'] ?? 0,
                    'esUltima' => $data['esUltima'] ?? true
                ]);
            }

            return $this->errorResponse('Error al obtener incapacidades', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getIncapacidadesByAgrupaciones:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener incapacidades');
        }
    }

    /**
     * Obtener una incapacidad por ID
     * GET /incapacidades/{id}
     */
    public function getIncapacidadById($id)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            Log::info('Obteniendo incapacidad por ID:', ['id' => $id]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->get($this->apiUrl . '/incapacidades/' . $id);

            if ($response->successful()) {
                $item = $response->json();
                $persona = $item['persona'] ?? [];
                $incapacidad = $item['incapacidad'] ?? [];
                $responsable = $item['responsable'] ?? [];

                return response()->json([
                    'success' => true,
                    'data' => [
                        'idIncapacidad' => $item['idIncapacidad'] ?? null,
                        'idPersona' => $persona['idPersona'] ?? null,
                        'usuario' => $persona['usuario'] ?? 'Sin usuario',
                        'nombre' => $persona['nombre'] ?? 'Sin nombre',
                        'numeroEmpleado' => $persona['numeroEmpleado'] ?? '',
                        'folio' => $item['folio'] ?? '',
                        'fechaDesde' => $item['fechaDesde'] ?? '',
                        'fechaHasta' => $item['fechaHasta'] ?? '',
                        'cantidad' => $item['cantidad'] ?? 0,
                        'idTipoIncapacidad' => $incapacidad['id'] ?? null,
                        'incapacidad' => $incapacidad['nombre'] ?? '',
                        'claveIncapacidad' => $incapacidad['clave'] ?? '',
                        'responsable' => $responsable['nombre'] ?? null,
                        'responsableUsuario' => $responsable['usuario'] ?? null,
                        'activo' => $item['activo'] ?? true,
                        'agrupaciones' => $item['agrupaciones'] ?? []
                    ]
                ]);
            }

            return $this->errorResponse('Error al obtener incapacidad', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getIncapacidadById:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener incapacidad');
        }
    }

    /**
     * Guardar nueva incapacidad
     * POST /incapacidades
     */
    public function storeIncapacidad(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Convertir incapacidad a entero si viene como string
            $incapacidad = is_numeric($request->incapacidad) ? (int) $request->incapacidad : $request->incapacidad;

            $data = [
                'idPersona' => (int) $request->idPersona,
                'folio' => $request->folio,
                'fechaDesde' => $request->fechaDesde,
                'fechaHasta' => $request->fechaHasta,
                'cantidad' => (int) $request->cantidad,
                'incapacidad' => $incapacidad
            ];

            Log::info('Guardando incapacidad - Data a enviar a API externa:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->post($this->apiUrl . '/incapacidades', $data);

            Log::info('API externa response status:', ['status' => $response->status()]);
            Log::info('API externa response body:', ['body' => $response->body()]);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Incapacidad guardada correctamente',
                    'data' => $response->json()
                ]);
            }

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al guardar incapacidad'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en storeIncapacidad:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Actualizar incapacidad
     * PATCH /incapacidades
     */
    public function updateIncapacidad(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $data = ['idIncapacidad' => (int) $request->idIncapacidad];

            if ($request->has('idPersona') && $request->idPersona) {
                $data['idPersona'] = (int) $request->idPersona;
            }
            if ($request->has('folio') && $request->folio) {
                $data['folio'] = $request->folio;
            }
            if ($request->has('fechaDesde') && $request->fechaDesde) {
                $data['fechaDesde'] = $request->fechaDesde;
            }
            if ($request->has('fechaHasta') && $request->fechaHasta) {
                $data['fechaHasta'] = $request->fechaHasta;
            }
            if ($request->has('cantidad') && $request->cantidad) {
                $data['cantidad'] = (int) $request->cantidad;
            }
            if ($request->has('idTipoIncapacidad') && $request->idTipoIncapacidad) {
                $data['idIncapacidad'] = (int) $request->idTipoIncapacidad;
            }

            Log::info('Actualizando incapacidad:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/incapacidades', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Incapacidad actualizada correctamente',
                    'data' => $response->json()
                ]);
            }

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al actualizar incapacidad'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en updateIncapacidad:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Dar de baja lógica a una incapacidad
     * PATCH /incapacidades/baja
     */
    public function bajaIncapacidad(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            if (!$request->has('idIncapacidad') || !$request->idIncapacidad) {
                return response()->json([
                    'success' => false,
                    'message' => 'El idIncapacidad es requerido'
                ], 422);
            }

            $data = ['idIncapacidad' => (int) $request->idIncapacidad];

            Log::info('Dando de baja incapacidad:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/incapacidades/baja', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Incapacidad dada de baja correctamente'
                ]);
            }

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al dar de baja'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en bajaIncapacidad:', ['error' => $e->getMessage()]);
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
