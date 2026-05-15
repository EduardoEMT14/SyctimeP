<?php

namespace App\Http\Controllers\Configuracion;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class PersonaController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    /**
     * Obtener todos los usuarios con paginación
     * GET /buscar/usuarios
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function getUsuarios(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Obtener parámetros de paginación del request, con valores por defecto
            $page = $request->get('page', 0);
            $size = $request->get('size', 20);

            Log::info('Obteniendo usuarios paginados:', ['page' => $page, 'size' => $size]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/buscar/usuarios', [
                'page' => $page,
                'size' => $size
            ]);

            if ($response->successful()) {
                $data = $response->json();

                // La respuesta ahora tiene estructura: datos, paginaActual, totalRegistros, totalPaginas, esUltima
                return response()->json([
                    'success' => true,
                    'data' => $data['datos'] ?? [], // Array de usuarios
                    'pagination' => [
                        'paginaActual' => $data['paginaActual'] ?? 0,
                        'totalRegistros' => $data['totalRegistros'] ?? 0,
                        'totalPaginas' => $data['totalPaginas'] ?? 0,
                        'esUltima' => $data['esUltima'] ?? true
                    ]
                ]);
            }

            Log::error('Error al obtener usuarios:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener usuarios'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getUsuarios:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener usuario por ID
     * GET /buscar/usuarios/usuario/{id}
     */
    public function getUsuarioById($id)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            Log::info('Obteniendo usuario por ID:', ['id' => $id]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/buscar/usuarios/usuario/' . $id);

            if ($response->successful()) {
                $usuario = $response->json();

                Log::info('Usuario obtenido:', ['id' => $usuario['idPersona'] ?? 'unknown']);

                return response()->json([
                    'success' => true,
                    'data' => $usuario
                ]);
            }

            Log::error('Error al obtener usuario por ID:', [
                'id' => $id,
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Usuario no encontrado'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getUsuarioById:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Buscar usuarios con filtros y paginación
     * GET /buscar/usuarios/search
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function searchUsuarios(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Parámetros de búsqueda y paginación
            $params = [
                'page' => $request->get('page', 0),
                'size' => $request->get('size', 20)
            ];

            // Filtros opcionales
            if ($request->has('usuario')) {
                $params['usuario'] = $request->get('usuario');
            }
            if ($request->has('nombre')) {
                $params['nombre'] = $request->get('nombre');
            }
            if ($request->has('rol')) {
                $params['rol'] = $request->get('rol');
            }
            if ($request->has('numeroEmpleado')) {
                $params['numeroEmpleado'] = $request->get('numeroEmpleado');
            }

            Log::info('Buscando usuarios con filtros:', $params);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/buscar/usuarios', $params);

            if ($response->successful()) {
                $data = $response->json();

                return response()->json([
                    'success' => true,
                    'data' => $data['datos'] ?? [],
                    'pagination' => [
                        'paginaActual' => $data['paginaActual'] ?? 0,
                        'totalRegistros' => $data['totalRegistros'] ?? 0,
                        'totalPaginas' => $data['totalPaginas'] ?? 0,
                        'esUltima' => $data['esUltima'] ?? true
                    ]
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al buscar usuarios'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en searchUsuarios:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    public function buscarJefesPorPuesto(Request $request)
    {
        try {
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

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout(30)->get($this->apiUrl . '/buscar/usuarios/jefes_por_puesto', $params);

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
            Log::error('Error en buscarJefesPorPuesto:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    /**
     * Obtener token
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
