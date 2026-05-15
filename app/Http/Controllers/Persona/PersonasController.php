<?php

namespace App\Http\Controllers\Persona;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class PersonasController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    /**
     * Vista para buscar personas
     */
    public function index()
    {
        return view('persona.index');
    }

    /**
     * Buscar usuarios (solo administradores)
     * GET /buscar/usuarios
     */
    public function buscarUsuarios(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Construir query params
            $params = [
                'page' => $request->get('page', 0),
                'size' => $request->get('size', 20),
                'estado' => $request->get('estado', 0) // 0=Todos, 1=Activo, 2=Inactivo
            ];

            // Búsqueda por texto
            if ($request->has('search') && $request->search) {
                $params['search'] = $request->search;
            }
            if ($request->has('puesto') && $request->puesto) {
                $params['puesto'] = $request->puesto;
            }
            if ($request->has('turno') && $request->turno) {
                $params['turno'] = $request->turno;
            }

            Log::info('Buscando usuarios:', $params);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->get($this->apiUrl . '/buscar/usuarios', $params);

            if ($response->successful()) {
                $data = $response->json();
                $datos = $data['datos'] ?? [];

                return response()->json([
                    'success' => true,
                    'data' => $datos,
                    'paginaActual' => $data['paginaActual'] ?? 0,
                    'totalRegistros' => $data['totalRegistros'] ?? 0,
                    'totalPaginas' => $data['totalPaginas'] ?? 0,
                    'esUltima' => $data['esUltima'] ?? true
                ]);
            }

            return $this->errorResponse('Error al buscar usuarios', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en buscarUsuarios:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al buscar usuarios');
        }
    }

    /**
     * Buscar usuarios por nombre (varios campos)
     * GET /buscar/usuarios/varioscampos/{nombre}
     */
    public function buscarUsuariosPorNombre(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Validar nombre (requerido)
            if (!$request->has('nombre') || !$request->nombre) {
                return response()->json([
                    'success' => false,
                    'message' => 'El nombre es requerido para la búsqueda'
                ], 422);
            }

            // Construir query params
            $params = [
                'page' => $request->get('page', 0),
                'size' => $request->get('size', 20),
                'nombre' => $request->nombre
            ];

            Log::info('Buscando usuarios por nombre:', $params);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->get($this->apiUrl . '/buscar/usuarios/varioscampos/' . urlencode($request->nombre), $params);

            if ($response->successful()) {
                $data = $response->json();
                $datos = $data['datos'] ?? [];

                return response()->json([
                    'success' => true,
                    'data' => $datos,
                    'paginaActual' => $data['paginaActual'] ?? 0,
                    'totalRegistros' => $data['totalRegistros'] ?? 0,
                    'totalPaginas' => $data['totalPaginas'] ?? 0,
                    'esUltima' => $data['esUltima'] ?? true
                ]);
            }

            return $this->errorResponse('Error al buscar usuarios por nombre', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en buscarUsuariosPorNombre:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al buscar usuarios por nombre');
        }
    }

    public function buscarUsuariosPuestoJefeTurnoIngreso(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $page = (int) $request->query('page', 0);
            $size = (int) $request->query('size', 20);
            $estado = $request->query('estado', 'ACTIVO');
            $nombre = $request->query('nombre', '');
            $idPuesto = $request->query('idPuesto');

            $params = [
                'page' => $page,
                'size' => $size,
                'estado' => $estado
            ];

            if ($nombre && trim($nombre) !== '') {
                $params['nombre'] = trim($nombre);
            }

            if ($idPuesto && $idPuesto !== 'todos') {
                $params['idPuesto'] = (int) $idPuesto;
            }

            Log::info('Buscando usuarios:', $params);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout(30)->get($this->apiUrl . '/buscar/usuarios/puesto_jefe_turno_ingreso', $params);

            if (!$response->successful()) {
                Log::error('Error en API Java:', [
                    'status' => $response->status(),
                    'body' => $response->body()
                ]);
                return response()->json(['success' => false, 'message' => 'Error al buscar usuarios'], $response->status());
            }

            $data = $response->json();

            return response()->json([
                'success' => true,
                'datos' => $data['datos'] ?? [],
                'totalRegistros' => $data['totalRegistros'] ?? 0,
                'totalPaginas' => $data['totalPaginas'] ?? 0,
                'paginaActual' => $data['paginaActual'] ?? 0,
                'esUltima' => $data['esUltima'] ?? false
            ]);
        } catch (\Exception $e) {
            Log::error('Error en buscarUsuariosPuestoJefeTurnoIngreso:', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return response()->json(['success' => false, 'message' => 'Error de conexión: ' . $e->getMessage()], 500);
        }
    }
    /**
     * Buscar usuarios dados de baja (empleados inactivos)
     * GET /api/buscar/usuarios/ingreso_baja
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function buscarUsuariosIngresoBaja(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $page = (int) $request->query('page', 0);
            $size = (int) $request->query('size', 20);
            $estado = $request->query('estado', 'INACTIVO');
            $nombre = $request->query('nombre', '');

            $params = [
                'page' => $page,
                'size' => $size,
                'estado' => $estado
            ];

            if ($nombre && trim($nombre) !== '') {
                $params['nombre'] = trim($nombre);
            }

            Log::info('Buscando usuarios dados de baja:', $params);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout(30)->get($this->apiUrl . '/buscar/usuarios/ingreso_baja', $params);

            if (!$response->successful()) {
                Log::error('Error en API Java:', [
                    'status' => $response->status(),
                    'body' => $response->body()
                ]);
                return response()->json(['success' => false, 'message' => 'Error al buscar usuarios'], $response->status());
            }

            $data = $response->json();

            return response()->json([
                'success' => true,
                'datos' => $data['datos'] ?? [],
                'totalRegistros' => $data['totalRegistros'] ?? 0,
                'totalPaginas' => $data['totalPaginas'] ?? 0,
                'paginaActual' => $data['paginaActual'] ?? 0,
                'esUltima' => $data['esUltima'] ?? false
            ]);
        } catch (\Exception $e) {
            Log::error('Error en buscarUsuariosIngresoBaja:', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return response()->json(['success' => false, 'message' => 'Error de conexión: ' . $e->getMessage()], 500);
        }
    }


    public function buscarJefesPorPuesto(Request $request)
    {
        try {
            Log::info('=== buscarJefesPorPuesto ===');
            Log::info('Parámetros:', $request->all());

            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $idPuesto = $request->query('idPuesto');
            if (!$idPuesto) {
                return response()->json(['success' => false, 'message' => 'idPuesto requerido'], 422);
            }

            $page = (int) $request->query('page', 0);
            $size = (int) $request->query('size', 20);
            $nombre = $request->query('nombre', '');

            $params = [
                'page' => $page,
                'size' => $size,
                'idPuesto' => (int) $idPuesto
            ];

            if ($nombre && trim($nombre) !== '') {
                $params['nombre'] = trim($nombre);
            }

            $url = $this->apiUrl . '/buscar/usuarios/jefes_por_puesto';
            Log::info('Llamando a:', ['url' => $url, 'params' => $params]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout(30)->get($url, $params);

            Log::info('Respuesta:', ['status' => $response->status(), 'body' => $response->body()]);

            if (!$response->successful()) {
                return response()->json(['success' => false, 'message' => 'Error al buscar jefes'], $response->status());
            }

            $data = $response->json();

            return response()->json([
                'success' => true,
                'data' => $data['datos'] ?? [],
                'pagination' => [
                    'totalRegistros' => $data['totalRegistros'] ?? 0,
                    'totalPaginas' => $data['totalPaginas'] ?? 0,
                    'paginaActual' => $data['paginaActual'] ?? 0,
                    'esUltima' => $data['esUltima'] ?? false
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Error en buscarJefesPorPuesto:', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return response()->json(['success' => false, 'message' => 'Error: ' . $e->getMessage()], 500);
        }
    }


    /**
     * Obtener usuario por ID con todos sus detalles
     * GET /usuarios/{id}
     */
    public function getUsuarioById($id)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Validar que el ID sea numérico
            if (!is_numeric($id)) {
                return response()->json([
                    'success' => false,
                    'message' => 'El ID del usuario debe ser numérico'
                ], 422);
            }

            Log::info('Obteniendo usuario por ID:', ['id' => $id]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->get($this->apiUrl . '/buscar/usuarios/usuario/' . $id);

            if ($response->successful()) {
                $data = $response->json();

                return response()->json([
                    'success' => true,
                    'data' => $data
                ]);
            }

            // Manejo específico para usuario no encontrado
            if ($response->status() == 404) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario no encontrado'
                ], 404);
            }

            return $this->errorResponse('Error al obtener usuario', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getUsuarioById:', ['error' => $e->getMessage(), 'id' => $id]);
            return $this->serverErrorResponse('Error al obtener usuario');
        }
    }

    /**
     * Dar de baja a un usuario (empleado)
     * PATCH /api/usuario/baja
     */
    public function darBajaUsuario(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $idPersona = $request->input('idPersona');
            if (!$idPersona) {
                return response()->json(['success' => false, 'message' => 'ID de persona requerido'], 422);
            }

            $idMotivoBaja = $request->input('idMotivoBaja');
            if (!$idMotivoBaja) {
                return response()->json(['success' => false, 'message' => 'Motivo de baja requerido'], 422);
            }

            $fechaBaja = $request->input('fechaBaja');
            if (!$fechaBaja) {
                return response()->json(['success' => false, 'message' => 'Fecha de baja requerida'], 422);
            }

            $data = [
                'idPersona' => (int) $idPersona,
                'idMotivoBaja' => (int) $idMotivoBaja,
                'fechaBaja' => $fechaBaja
            ];

            Log::info('Dando de baja usuario:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout(30)->patch($this->apiUrl . '/usuario/baja', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Usuario dado de baja correctamente'
                ]);
            }

            $errorBody = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorBody['mensaje'] ?? 'Error al dar de baja'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en darBajaUsuario:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener el último número de empleado
     * GET /usuario/numero_empleado
     */
    public function getUltimoNumeroEmpleado()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            Log::info('Obteniendo último número de empleado');

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->get($this->apiUrl . '/usuario/numero_empleado');

            if ($response->successful()) {
                // La respuesta es un número plano
                $numero = $response->body();

                return response()->json([
                    'success' => true,
                    'data' => (int) $numero
                ]);
            }

            return $this->errorResponse('Error al obtener último número de empleado', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getUltimoNumeroEmpleado:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener último número de empleado');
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
