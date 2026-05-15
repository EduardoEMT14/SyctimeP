<?php

namespace App\Http\Controllers\Prenomina;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class ComedorController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    /**
     * Vista para comedor
     */
    public function index()
    {
        return view('prenomina.comedor.index');
    }

    /**
     * Obtener registros de comedor por usuario
     * GET /comedor/usuario
     */
    public function getComedorByUsuario(Request $request)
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
            $url = $this->apiUrl . '/comedor/usuario?';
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

            Log::info('Obteniendo registros de comedor por usuario - URL:', ['url' => $url]);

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

                // Transformar los datos para el frontend
                $datosTransformados = array_map(function ($item) {
                    $persona = $item['persona'] ?? [];

                    return [
                        'idHorarioComida' => $item['idHorarioComida'] ?? null,
                        'idPersona' => $persona['idPersona'] ?? null,
                        'usuario' => $persona['usuario'] ?? 'Sin usuario',
                        'nombre' => $persona['nombre'] ?? 'Sin nombre',
                        'numeroEmpleado' => $persona['numeroEmpleado'] ?? '',
                        'fecha' => $item['fecha'] ?? '',
                        'entrada' => isset($item['entrada']) ? substr($item['entrada'], 0, 8) : null,
                        'salida' => isset($item['salida']) ? substr($item['salida'], 0, 8) : null,
                        'tiempoComida' => isset($item['tiempoComida']) ? substr($item['tiempoComida'], 0, 8) : null,
                        'tiempoPolitica' => isset($item['tiempoPolitica']) ? substr($item['tiempoPolitica'], 0, 8) : null,
                        'diferencia' => isset($item['diferencia']) ? substr($item['diferencia'], 0, 8) : null,
                        'texto' => $item['texto'] ?? '',
                        'estatus' => $item['estatus'] ?? true,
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

            Log::error('Error API comedor/usuario:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return $this->errorResponse('Error al obtener registros de comedor', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getComedorByUsuario:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener registros de comedor');
        }
    }

    /**
     * Obtener registros de comedor por agrupaciones
     * GET /comedor/agrupaciones
     */
    public function getComedorByAgrupaciones(Request $request)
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
            $url = $this->apiUrl . '/comedor/agrupaciones?';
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

            Log::info('Obteniendo registros de comedor por agrupaciones - URL:', ['url' => $url]);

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

                // Transformar los datos para el frontend
                $datosTransformados = array_map(function ($item) {
                    $persona = $item['persona'] ?? [];

                    return [
                        'idHorarioComida' => $item['idHorarioComida'] ?? null,
                        'idPersona' => $persona['idPersona'] ?? null,
                        'usuario' => $persona['usuario'] ?? 'Sin usuario',
                        'nombre' => $persona['nombre'] ?? 'Sin nombre',
                        'numeroEmpleado' => $persona['numeroEmpleado'] ?? '',
                        'fecha' => $item['fecha'] ?? '',
                        'entrada' => isset($item['entrada']) ? substr($item['entrada'], 0, 8) : null,
                        'salida' => isset($item['salida']) ? substr($item['salida'], 0, 8) : null,
                        'tiempoComida' => isset($item['tiempoComida']) ? substr($item['tiempoComida'], 0, 8) : null,
                        'tiempoPolitica' => isset($item['tiempoPolitica']) ? substr($item['tiempoPolitica'], 0, 8) : null,
                        'diferencia' => isset($item['diferencia']) ? substr($item['diferencia'], 0, 8) : null,
                        'texto' => $item['texto'] ?? '',
                        'estatus' => $item['estatus'] ?? true,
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

            Log::error('Error API comedor/agrupaciones:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return $this->errorResponse('Error al obtener registros de comedor', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getComedorByAgrupaciones:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener registros de comedor');
        }
    }

    /**
     * Obtener un registro de comedor por ID
     * GET /comedor/{id}
     */
    public function getComedorById($id)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            Log::info('Obteniendo registro de comedor por ID:', ['id' => $id]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->get($this->apiUrl . '/comedor/' . $id);

            if ($response->successful()) {
                $item = $response->json();
                $persona = $item['persona'] ?? [];

                $registroTransformado = [
                    'idHorarioComida' => $item['idHorarioComida'] ?? null,
                    'idPersona' => $persona['idPersona'] ?? null,
                    'usuario' => $persona['usuario'] ?? 'Sin usuario',
                    'nombre' => $persona['nombre'] ?? 'Sin nombre',
                    'fecha' => $item['fecha'] ?? '',
                    'entrada' => isset($item['entrada']) ? substr($item['entrada'], 0, 8) : null,
                    'salida' => isset($item['salida']) ? substr($item['salida'], 0, 8) : null,
                    'agrupaciones' => $item['agrupaciones'] ?? []
                ];

                return response()->json([
                    'success' => true,
                    'data' => $registroTransformado
                ]);
            }

            return $this->errorResponse('Error al obtener registro', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getComedorById:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener registro');
        }
    }

    /**
     * Guardar nuevo registro de comedor
     * POST /comedor
     */
    public function store(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $data = [
                'idPersona' => (int) $request->idPersona,
                'fecha' => $request->fecha,
                'entrada' => $request->entrada,
                'salida' => $request->salida
            ];

            Log::info('Guardando registro de comedor:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->post($this->apiUrl . '/comedor', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Registro guardado correctamente',
                    'data' => $response->json()
                ]);
            }

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al guardar registro'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en store comedor:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Actualizar registro de comedor
     * PATCH /comedor
     */
    public function update(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $data = [
                'idHorarioComida' => (int) $request->idHorarioComida,
                'idPersona' => (int) $request->idPersona,
                'fecha' => $request->fecha,
                'entrada' => $request->entrada,
                'salida' => $request->salida
            ];

            Log::info('Actualizando registro de comedor:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/comedor', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Registro actualizado correctamente',
                    'data' => $response->json()
                ]);
            }

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al actualizar registro'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en update comedor:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    public function cambiarEstatus(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $data = [
                'idHorarioComida' => (int) $request->idHorarioComida,
                'estatus' => $request->estatus
            ];

            Log::info('Cambiando estatus de comedor:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/comedor', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Estatus actualizado correctamente',
                    'data' => $response->json()
                ]);
            }

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al actualizar estatus'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en cambiarEstatus comedor:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Eliminar registro de comedor
     * DELETE /comedor/{id}
     */
    public function destroy($id)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            Log::info('Eliminando registro de comedor:', ['id' => $id]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->delete($this->apiUrl . '/comedor/' . $id);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Registro eliminado correctamente'
                ]);
            }

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al eliminar registro'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en destroy comedor:', ['error' => $e->getMessage()]);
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
