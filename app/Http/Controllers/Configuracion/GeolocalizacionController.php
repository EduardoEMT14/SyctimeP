<?php

namespace App\Http\Controllers\Configuracion;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class GeolocalizacionController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/geolocalizacion';
    private $timeout = 30;

    // ==================== MÉTODOS AUXILIARES ====================

    /**
     * Obtener el token JWT de la sesión
     */
    private function getToken()
    {
        $token = Session::get('Token_JWT');
        return $token ? str_replace('Bearer ', '', $token) : null;
    }

    /**
     * Realizar petición HTTP con headers estándar
     */
    private function makeRequest($method, $endpoint, $data = null, $queryParams = [])
    {
        $token = $this->getToken();
        if (!$token) {
            return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
        }

        $client = Http::withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
            'Content-Type' => 'application/json'
        ])->timeout($this->timeout);

        try {
            $response = null;

            switch (strtoupper($method)) {
                case 'GET':
                    $response = $client->get($this->apiUrl . $endpoint, $queryParams);
                    break;
                case 'POST':
                    $response = $client->post($this->apiUrl . $endpoint, $data);
                    break;
                case 'PATCH':
                    $response = $client->patch($this->apiUrl . $endpoint, $data);
                    break;
                case 'PUT':
                    $response = $client->put($this->apiUrl . $endpoint, $data);
                    break;
                default:
                    throw new \Exception('Método HTTP no soportado');
            }

            return $response;
        } catch (\Exception $e) {
            Log::error("Error en petición HTTP [{$method} {$endpoint}]:", ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    private function handleHttpError($response, $defaultMessage = 'Error en la solicitud')
    {
        $errorBody = $response->json();

        // ✅ Log para depuración
        Log::info('Error response from microservice:', [
            'status' => $response->status(),
            'body' => $errorBody
        ]);

        // Priorizar 'mensaje' (como viene en tu error), luego 'message'
        if (isset($errorBody['mensaje'])) {
            return $errorBody['mensaje'];
        }

        if (isset($errorBody['message'])) {
            return $errorBody['message'];
        }

        // Si el body es un string directamente
        if (is_string($errorBody)) {
            return $errorBody;
        }

        return $defaultMessage;
    }
    /**
     * Formatear respuesta exitosa
     */
    private function successResponse($data = null, $message = null, $extraData = [])
    {
        $response = ['success' => true];

        if ($message) {
            $response['message'] = $message;
        }

        if ($data !== null) {
            $response['data'] = $data;
        }

        return response()->json(array_merge($response, $extraData));
    }

    /**
     * Formatear respuesta de error
     */
    private function errorResponse($message, $statusCode = 400, $extraData = [])
    {
        $response = ['success' => false, 'message' => $message];
        return response()->json(array_merge($response, $extraData), $statusCode);
    }

    // ==================== API: AGRUPACIONES GEOGRÁFICAS ====================

    /**
     * Obtener todas las agrupaciones geográficas con sus puntos
     * GET /api/geolocalizacion/agrupaciones
     */
    public function getAgrupaciones()
    {
        try {
            $response = $this->makeRequest('GET', '/agrupaciones');

            if (!$response->successful()) {
                return $this->errorResponse(
                    $this->handleHttpError($response, 'Error al obtener agrupaciones'),
                    $response->status()
                );
            }

            return $this->successResponse($response->json());
        } catch (\Exception $e) {
            Log::error('Error en getAgrupaciones:', ['error' => $e->getMessage()]);
            return $this->errorResponse('Error de conexión', 500);
        }
    }

    /**
     * Obtener lista de usuarios con filtro por tipo de registro
     * GET /api/geolocalizacion/usuarios/buscar
     * 
     * Tipos disponibles:
     * - REGISTRADOS: Usuarios que ya tienen puntos configurados
     * - NO_REGISTRADOS: Usuarios que NO tienen puntos configurados
     * - TODOS: Todos los usuarios
     */
    public function buscarUsuarios(Request $request)
    {
        try {
            // Validar parámetros
            $request->validate([
                'page' => 'nullable|integer|min:0',
                'tipo' => 'nullable|string|in:REGISTRADOS,NO_REGISTRADOS,TODOS'
            ]);

            // Parámetros para el microservicio
            $page = $request->input('page', 0);
            $tipo = $request->input('tipo', 'TODOS');

            // Construir query params
            $queryParams = [
                'page' => $page,
                'tipo' => $tipo
            ];

            // Hacer la petición al microservicio Java
            $response = $this->makeRequest('GET', '/usuario/buscar', null, $queryParams);

            if (!$response->successful()) {
                return $this->errorResponse(
                    $this->handleHttpError($response, 'Error al obtener usuarios'),
                    $response->status()
                );
            }

            $data = $response->json();

            // Formatear respuesta para el frontend
            return $this->successResponse([
                'usuarios' => $data['datos'] ?? [],
                'paginacion' => [
                    'pagina_actual' => $data['paginaActual'] ?? 0,
                    'total_registros' => $data['totalRegistros'] ?? 0,
                    'total_paginas' => $data['totalPaginas'] ?? 0,
                    'es_ultima' => $data['esUltima'] ?? true,
                    'tamano_pagina' => 20
                ]
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return $this->errorResponse('Error de validación', 422, ['errors' => $e->errors()]);
        } catch (\Exception $e) {
            Log::error('Error en buscarUsuarios:', ['error' => $e->getMessage()]);
            return $this->errorResponse('Error de conexión con el servidor', 500);
        }
    }

    /**
     * Obtener una agrupación específica por ID
     * GET /api/geolocalizacion/agrupaciones/agrupacion/{id}
     */
    public function getAgrupacionById($id)
    {
        try {
            $response = $this->makeRequest('GET', "/agrupaciones/agrupacion/{$id}");

            if (!$response->successful()) {
                return $this->errorResponse(
                    $this->handleHttpError($response, 'Error al obtener la agrupación'),
                    $response->status()
                );
            }

            $data = $response->json();

            // El endpoint puede devolver array directo o con estructura anidada
            if (isset($data['success']) && isset($data['data'])) {
                return $this->successResponse($data['data']);
            }

            return $this->successResponse($data);
        } catch (\Exception $e) {
            Log::error('Error en getAgrupacionById:', ['error' => $e->getMessage()]);
            return $this->errorResponse('Error de conexión', 500);
        }
    }

    /**
     * Obtener un punto geográfico específico por ID
     * GET /api/geolocalizacion/agrupaciones/geo/{id}
     */
    public function getPuntoById($id)
    {
        try {
            $response = $this->makeRequest('GET', "/agrupaciones/geo/{$id}");

            if (!$response->successful()) {
                return $this->errorResponse(
                    $this->handleHttpError($response, 'Error al obtener el punto geográfico'),
                    $response->status()
                );
            }

            return $this->successResponse($response->json());
        } catch (\Exception $e) {
            Log::error('Error en getPuntoById:', ['error' => $e->getMessage()]);
            return $this->errorResponse('Error de conexión', 500);
        }
    }

    /**
     * Crear un nuevo punto geográfico en una agrupación
     * POST /api/geolocalizacion/agrupaciones
     */
    public function storePunto(Request $request)
    {
        try {
            // ✅ Solo validaciones básicas de formato (no requieren BD)
            $validated = $request->validate([
                'puntoNombre' => 'required|string|max:100',
                'longitud' => 'required|numeric|between:-180,180',
                'latitud' => 'required|numeric|between:-90,90',
                'tolerancia' => 'required|integer|min:10|max:1000',
                'idAgrupacion' => 'required|integer' // ❌ ELIMINAR 'exists:agrupaciones,id'
            ]);

            // ✅ Enviar la petición al microservicio Java (él hará todas las validaciones)
            $response = $this->makeRequest('POST', '/agrupaciones', $validated);

            if ($response->successful()) {
                return $this->successResponse(
                    $response->json(),
                    'Punto geográfico creado correctamente'
                );
            }

            // ✅ Propagar la respuesta del microservicio tal cual (código y mensaje)
            $statusCode = $response->status();
            $responseData = $response->json();

            // Si el microservicio ya devuelve el formato correcto, retornarlo directamente
            if (isset($responseData['mensaje']) || isset($responseData['message'])) {
                return response()->json($responseData, $statusCode);
            }

            // Fallback para otros errores
            return $this->errorResponse(
                $this->handleHttpError($response, 'Error al crear el punto geográfico'),
                $statusCode
            );
        } catch (\Illuminate\Validation\ValidationException $e) {
            // Errores de validación básica (formato)
            return $this->errorResponse('Error de validación', 422, ['errors' => $e->errors()]);
        } catch (\Exception $e) {
            Log::error('Error en storePunto:', ['error' => $e->getMessage()]);
            return $this->errorResponse('Error de conexión con el servidor', 500);
        }
    }

    public function updatePunto(Request $request)
    {
        try {
            // ✅ Solo validaciones básicas
            $validated = $request->validate([
                'puntoNombre' => 'required|string|max:100',
                'longitud' => 'required|numeric|between:-180,180',
                'latitud' => 'required|numeric|between:-90,90',
                'tolerancia' => 'required|integer|min:10|max:1000',
                'idAgrupacionPunto' => 'required|integer',
                'idAgrupacion' => 'required|integer' // ❌ Eliminar exists
            ]);

            $response = $this->makeRequest('PATCH', '/agrupaciones', $validated);

            if ($response->successful()) {
                return $this->successResponse(
                    $response->json(),
                    'Punto geográfico actualizado correctamente'
                );
            }

            // ✅ Propagar la respuesta del microservicio
            $statusCode = $response->status();
            $responseData = $response->json();

            if (isset($responseData['mensaje']) || isset($responseData['message'])) {
                return response()->json($responseData, $statusCode);
            }

            return $this->errorResponse(
                $this->handleHttpError($response, 'Error al actualizar el punto geográfico'),
                $statusCode
            );
        } catch (\Exception $e) {
            Log::error('Error en updatePunto:', ['error' => $e->getMessage()]);
            return $this->errorResponse('Error de conexión', 500);
        }
    }

    public function darBajaPunto(Request $request)
    {
        try {
            // ✅ Solo validar que el ID existe (formato, no BD)
            $validated = $request->validate([
                'idAgrupacionPunto' => 'required|integer'
            ]);

            $response = $this->makeRequest('PATCH', '/agrupaciones/baja', $validated);

            if ($response->successful()) {
                return $this->successResponse(null, 'Punto geográfico eliminado correctamente');
            }

            // ✅ Propagar la respuesta del microservicio
            $statusCode = $response->status();
            $responseData = $response->json();

            if (isset($responseData['mensaje']) || isset($responseData['message'])) {
                return response()->json($responseData, $statusCode);
            }

            return $this->errorResponse(
                $this->handleHttpError($response, 'Error al eliminar el punto geográfico'),
                $statusCode
            );
        } catch (\Exception $e) {
            Log::error('Error en darBajaPunto:', ['error' => $e->getMessage()]);
            return $this->errorResponse('Error de conexión', 500);
        }
    }

    public function togglePuntoUsuario(Request $request)
    {
        try {
            $validated = $request->validate([
                'idAgrupacionPunto' => 'required|integer',
                'idPersona' => 'required|integer',
                'estatus' => 'required|boolean'
            ]);

            $response = $this->makeRequest('PATCH', '/agrupaciones/usuario', $validated);

            if ($response->successful()) {
                $message = $validated['estatus']
                    ? 'Punto asignado correctamente'
                    : 'Punto desasignado correctamente';

                return $this->successResponse(null, $message);
            }

            return $this->errorResponse(
                $this->handleHttpError($response, 'Error al actualizar la asignación'),
                $response->status()
            );
        } catch (\Exception $e) {
            Log::error('Error en togglePuntoUsuario:', ['error' => $e->getMessage()]);
            return $this->errorResponse('Error de conexión', 500);
        }
    }

    public function getUsuarioConfig($id)
    {
        try {
            $response = $this->makeRequest('GET', "/usuario/buscar/{$id}");

            if ($response->successful()) {
                return $this->successResponse($response->json());
            }

            return $this->errorResponse(
                $this->handleHttpError($response, 'Error al obtener configuración del usuario'),
                $response->status()
            );
        } catch (\Exception $e) {
            Log::error('Error en getUsuarioConfig:', ['error' => $e->getMessage()]);
            return $this->errorResponse('Error de conexión', 500);
        }
    }

    public function storeUsuarioPunto(Request $request)
    {
        try {
            $validated = $request->validate([
                'puntoNombre' => 'required|string|max:100',
                'longitud' => 'required|numeric|between:-180,180',
                'latitud' => 'required|numeric|between:-90,90',
                'tolerancia' => 'required|integer|min:10|max:1000',
                'idPersona' => 'required|integer'
            ]);

            $response = $this->makeRequest('POST', '/usuario', $validated);

            if ($response->successful()) {
                return $this->successResponse($response->json(), 'Punto de usuario creado correctamente');
            }

            return $this->errorResponse(
                $this->handleHttpError($response, 'Error al crear punto para el usuario'),
                $response->status()
            );
        } catch (\Exception $e) {
            Log::error('Error en storeUsuarioPunto:', ['error' => $e->getMessage()]);
            return $this->errorResponse('Error de conexión', 500);
        }
    }

    public function updateUsuarioPunto(Request $request)
    {
        try {
            $validated = $request->validate([
                'puntoNombre' => 'required|string|max:100',
                'longitud' => 'required|numeric|between:-180,180',
                'latitud' => 'required|numeric|between:-90,90',
                'tolerancia' => 'required|integer|min:10|max:1000',
                'idUsuarioPunto' => 'required|integer',
                'idUsuario' => 'required|integer'
            ]);

            $response = $this->makeRequest('PATCH', '/usuario', $validated);

            if ($response->successful()) {
                return $this->successResponse($response->json(), 'Punto de usuario actualizado correctamente');
            }

            return $this->errorResponse(
                $this->handleHttpError($response, 'Error al actualizar punto del usuario'),
                $response->status()
            );
        } catch (\Exception $e) {
            Log::error('Error en updateUsuarioPunto:', ['error' => $e->getMessage()]);
            return $this->errorResponse('Error de conexión', 500);
        }
    }
    public function darBajaUsuarioPunto(Request $request)
    {
        try {
            $validated = $request->validate([
                'idUsuarioPunto' => 'required|integer',
                'idUsuario' => 'required|integer'
            ]);

            $response = $this->makeRequest('PATCH', '/usuario/baja', $validated);

            if ($response->successful()) {
                return $this->successResponse(null, 'Punto de usuario eliminado correctamente');
            }

            return $this->errorResponse(
                $this->handleHttpError($response, 'Error al eliminar el punto'),
                $response->status()
            );
        } catch (\Exception $e) {
            Log::error('Error en darBajaUsuarioPunto:', ['error' => $e->getMessage()]);
            return $this->errorResponse('Error de conexión', 500);
        }
    }
    public function toggleAccesoLibre(Request $request)
    {
        try {
            $validated = $request->validate([
                'idPersona' => 'required|integer',
                'accesoLibre' => 'required|boolean'
            ]);

            $response = $this->makeRequest('PATCH', '/usuario/acceso', $validated);

            if ($response->successful()) {
                $message = $validated['accesoLibre']
                    ? 'Acceso libre activado'
                    : 'Acceso libre desactivado';

                return $this->successResponse(null, $message);
            }

            return $this->errorResponse(
                $this->handleHttpError($response, 'Error al actualizar acceso'),
                $response->status()
            );
        } catch (\Exception $e) {
            Log::error('Error en toggleAccesoLibre:', ['error' => $e->getMessage()]);
            return $this->errorResponse('Error de conexión', 500);
        }
    }

    public function permitirRegistro()
    {
        try {
            $response = $this->makeRequest('GET', '/usuario/permitir_registro');

            if ($response->successful()) {
                $data = $response->json();

                // Retornar la data exactamente como viene del microservicio
                return response()->json([
                    'success' => true,
                    'data' => $data
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => $this->handleHttpError($response, 'Error al verificar permiso de registro')
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en permitirRegistro:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión con el servidor'
            ], 500);
        }
    }
    public function validarUbicacion(Request $request)
    {
        try {
            // 🔥 Obtener el JSON crudo directamente
            $rawBody = $request->getContent();
            $data = json_decode($rawBody, true);

            // Si el JSON viene envuelto en un campo "body", extraerlo
            if (isset($data['body'])) {
                $data = json_decode($data['body'], true);
            }

            // Log para depuración
            Log::info('Datos procesados para microservicio:', ['data' => $data]);

            $token = $this->getToken();

            $client = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json',
                'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            ])->timeout($this->timeout);

            $response = $client->post($this->apiUrl . '/usuario/registrar', $data);

            $responseData = $response->json();

            Log::info('Respuesta del microservicio:', ['response' => $responseData]);

            return response()->json($responseData, $response->status());
        } catch (\Exception $e) {
            Log::error('Error en validarUbicacion:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }
    public function getBitacora(Request $request)
    {
        try {
            // Validar parámetros requeridos
            $request->validate([
                'inicio' => 'required|date_format:Y-m-d',
                'fin' => 'required|date_format:Y-m-d',
                'page' => 'nullable|integer|min:0',
                'idUsuarios' => 'nullable',
                'idUsuarios.*' => 'integer',
                'idAgrupaciones' => 'nullable',
                'idAgrupaciones.*' => 'integer'
            ]);

            // Construcción de query params
            $queryParams = [
                'page' => $request->input('page', 0),
                'inicio' => $request->input('inicio'),
                'fin' => $request->input('fin')
            ];

            // Manejar idUsuarios (puede ser array o single value)
            if ($request->has('idUsuarios')) {
                $idUsuarios = $request->input('idUsuarios');
                if (is_array($idUsuarios)) {
                    $queryParams['idUsuarios'] = $idUsuarios;
                } else {
                    $queryParams['idUsuarios'] = [$idUsuarios];
                }
            }

            // Manejar idAgrupaciones (puede ser array o single value)
            if ($request->has('idAgrupaciones')) {
                $idAgrupaciones = $request->input('idAgrupaciones');
                if (is_array($idAgrupaciones)) {
                    $queryParams['idAgrupaciones'] = $idAgrupaciones;
                } else {
                    $queryParams['idAgrupaciones'] = [$idAgrupaciones];
                }
            }

            $response = $this->makeRequest('GET', '/bitacora', null, $queryParams);

            if ($response->successful()) {
                $data = $response->json();

                // Formatear respuesta para el frontend
                return $this->successResponse([
                    'registros' => $data['datos'] ?? [],
                    'paginacion' => [
                        'pagina_actual' => $data['paginaActual'] ?? 0,
                        'total_registros' => $data['totalRegistros'] ?? 0,
                        'total_paginas' => $data['totalPaginas'] ?? 0,
                        'es_ultima' => $data['esUltima'] ?? true
                    ]
                ]);
            }

            return $this->errorResponse(
                $this->handleHttpError($response, 'Error al obtener bitácora'),
                $response->status()
            );
        } catch (\Illuminate\Validation\ValidationException $e) {
            return $this->errorResponse('Error de validación', 422, ['errors' => $e->errors()]);
        } catch (\Exception $e) {
            Log::error('Error en getBitacora:', ['error' => $e->getMessage()]);
            return $this->errorResponse('Error de conexión', 500);
        }
    }
    public function getBitacoraAmigable(Request $request)
    {
        try {
            // Validar fechas con nombres amigables
            $request->validate([
                'fecha_inicio' => 'required|date_format:Y-m-d',
                'fecha_fin' => 'required|date_format:Y-m-d',
                'pagina' => 'nullable|integer|min:1',
                'usuarios' => 'nullable|array',
                'usuarios.*' => 'integer',
                'agrupaciones' => 'nullable|array',
                'agrupaciones.*' => 'integer'
            ]);

            // Convertir a formato esperado por el backend
            $queryParams = [
                'page' => max(0, $request->input('pagina', 1) - 1),
                'inicio' => $request->input('fecha_inicio'),
                'fin' => $request->input('fecha_fin')
            ];

            // Mapear nombres de parámetros
            if ($request->has('usuarios')) {
                $queryParams['idUsuarios'] = $request->input('usuarios');
            }

            if ($request->has('agrupaciones')) {
                $queryParams['idAgrupaciones'] = $request->input('agrupaciones');
            }

            $response = $this->makeRequest('GET', '/bitacora', null, $queryParams);

            if (!$response->successful()) {
                return $this->errorResponse(
                    $this->handleHttpError($response, 'Error al obtener bitácora'),
                    $response->status()
                );
            }

            $data = $response->json();

            // Formatear respuesta con nombres amigables
            return $this->successResponse([
                'registros' => $data['datos'] ?? [],
                'paginacion' => [
                    'pagina_actual' => ($data['paginaActual'] ?? 0) + 1,
                    'total_paginas' => $data['totalPaginas'] ?? 0,
                    'total_registros' => $data['totalRegistros'] ?? 0,
                    'registros_por_pagina' => count($data['datos'] ?? []),
                    'es_ultima_pagina' => $data['esUltima'] ?? true
                ],
                'filtros_aplicados' => [
                    'fecha_inicio' => $request->input('fecha_inicio'),
                    'fecha_fin' => $request->input('fecha_fin'),
                    'usuarios' => $request->input('usuarios', []),
                    'agrupaciones' => $request->input('agrupaciones', [])
                ]
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return $this->errorResponse('Error de validación', 422, ['errors' => $e->errors()]);
        } catch (\Exception $e) {
            Log::error('Error en getBitacoraAmigable:', ['error' => $e->getMessage()]);
            return $this->errorResponse('Error de conexión', 500);
        }
    }
    public function subirFotoUsuario($id, Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            // Validar archivo
            $request->validate([
                'archivo' => 'required|file|image|max:5120'
            ]);

            $archivo = $request->file('archivo');

            // Enviar al microservicio Java COMO MULTIPART/FORM-DATA (sin convertir a base64)
            $client = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout(60);

            // ✅ Usar attach() para enviar el archivo como multipart/form-data
            $response = $client->attach(
                'archivo',           // nombre del campo
                file_get_contents($archivo->getPathname()), // contenido
                $archivo->getClientOriginalName()  // nombre del archivo
            )->post($this->apiUrl . "/reconocimiento_facial/foto/{$id}");

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => $response->json()['mensaje'] ?? $response->json()['message'] ?? 'Foto subida correctamente'
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => $response->json()['mensaje'] ?? $response->json()['message'] ?? 'Error al subir la foto'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en subirFotoUsuario:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error en el servidor: ' . $e->getMessage()], 500);
        }
    }
    public function getFotoUsuario($id)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->errorResponse('Sesión no válida', 401);
            }

            $client = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'image/png, image/jpeg, image/jpg, */*'
            ])->timeout($this->timeout);

            $response = $client->get($this->apiUrl . "/reconocimiento_facial/foto/{$id}");

            if ($response->successful()) {
                $contentType = $response->header('Content-Type');

                if (str_contains($contentType, 'image/')) {
                    return response($response->body())
                        ->header('Content-Type', $contentType)
                        ->header('Content-Length', $response->header('Content-Length'));
                }

                $data = $response->json();
                if (isset($data['mensaje']) || isset($data['message'])) {
                    return $this->errorResponse(
                        $data['mensaje'] ?? $data['message'] ?? 'Error al obtener la foto',
                        $response->status()
                    );
                }

                return $this->errorResponse('No se pudo obtener la fotografía', 404);
            }

            $errorMessage = $this->handleHttpError($response, 'Error al obtener la fotografía');

            return $this->errorResponse($errorMessage, $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getFotoUsuario:', ['error' => $e->getMessage(), 'id' => $id]);
            return $this->errorResponse('Error de conexión', 500);
        }
    }
}
