<?php

namespace App\Http\Controllers\Reportes;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class RegistrosExitososController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    /**
     * Obtener registros exitosos por usuario (múltiples usuarios)
     * GET /reporteria/registrosexitsos/usuario
     */
    public function getRegistrosPorUsuario(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $inicio = $request->get('inicio');
            if (!$inicio) {
                return response()->json([
                    'success' => false,
                    'message' => 'La fecha de inicio es requerida'
                ], 422);
            }

            $size = $request->has('size') ? intval($request->size) : 20;
            $page = $request->has('page') ? intval($request->page) : 0;

            // Construir URL manualmente
            $url = $this->apiUrl . '/reporteria/registrosexitsos/usuario?';
            $url .= "page=" . $page;
            $url .= "&size=" . $size;
            $url .= "&inicio=" . urlencode($inicio);
            $url .= "&estatusABuscar=TODOS";

            if ($request->has('fin') && $request->fin) {
                $url .= "&fin=" . urlencode($request->fin);
            }

            // PROCESAR IDs DE USUARIOS
            if ($request->has('usuarios') && !empty($request->usuarios)) {
                $usuarios = $request->input('usuarios');

                if (is_string($usuarios) && strpos($usuarios, ',') !== false) {
                    $usuarios = explode(',', $usuarios);
                }

                if (is_array($usuarios)) {
                    foreach ($usuarios as $id) {
                        $url .= "&usuarios=" . (int) trim($id);
                    }
                } else if ($usuarios) {
                    $url .= "&usuarios=" . (int) $usuarios;
                }
            }

            Log::info('Obteniendo registros exitosos por usuario - URL:', ['url' => $url]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($url);

            if ($response->successful()) {
                $data = $response->json();

                return response()->json([
                    'success' => true,
                    'data' => $this->transformarRegistros($data['datos'] ?? []),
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
                'message' => 'Error al obtener registros'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getRegistrosPorUsuario:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener registros exitosos por agrupaciones (múltiples agrupaciones)
     * GET /reporteria/registrosexitsos/agrupaciones
     */
    public function getRegistrosPorAgrupaciones(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $inicio = $request->get('inicio');
            if (!$inicio) {
                return response()->json([
                    'success' => false,
                    'message' => 'La fecha de inicio es requerida'
                ], 422);
            }

            $size = $request->has('size') ? intval($request->size) : 20;
            $page = $request->has('page') ? intval($request->page) : 0;

            // Construir URL
            $url = $this->apiUrl . '/reporteria/registrosexitsos/agrupaciones?';
            $url .= "page=" . $page;
            $url .= "&size=" . $size;
            $url .= "&inicio=" . urlencode($inicio);
            $url .= "&estatusABuscar=TODOS";

            if ($request->has('fin') && $request->fin) {
                $url .= "&fin=" . urlencode($request->fin);
            }

            // 🔥 CORRECCIÓN: Usar 'idsAgrupaciones' como parámetro (según Swagger)
            if ($request->has('idsAgrupaciones') && !empty($request->idsAgrupaciones)) {
                $idsAgrupaciones = $request->input('idsAgrupaciones');

                // Si es un string separado por comas (viene del JS)
                if (is_string($idsAgrupaciones) && strpos($idsAgrupaciones, ',') !== false) {
                    $idsAgrupaciones = explode(',', $idsAgrupaciones);
                }

                // Si es un array, agregar cada uno como parámetro repetido
                if (is_array($idsAgrupaciones)) {
                    foreach ($idsAgrupaciones as $id) {
                        $url .= "&idsAgrupaciones=" . (int) trim($id);
                    }
                } else if ($idsAgrupaciones) {
                    $url .= "&idsAgrupaciones=" . (int) $idsAgrupaciones;
                }
            }

            // También soportar el parámetro 'agrupaciones' por compatibilidad (pero convertir a idsAgrupaciones)
            if ($request->has('agrupaciones') && !$request->has('idsAgrupaciones')) {
                $agrupaciones = $request->input('agrupaciones');

                if (is_string($agrupaciones) && strpos($agrupaciones, ',') !== false) {
                    $agrupaciones = explode(',', $agrupaciones);
                }

                if (is_array($agrupaciones)) {
                    foreach ($agrupaciones as $id) {
                        $url .= "&idsAgrupaciones=" . (int) trim($id);
                    }
                } else if ($agrupaciones) {
                    $url .= "&idsAgrupaciones=" . (int) $agrupaciones;
                }
            }

            Log::info('URL registros exitosos por agrupaciones:', ['url' => $url]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($url);

            if ($response->successful()) {
                $data = $response->json();

                return response()->json([
                    'success' => true,
                    'data' => $this->transformarRegistros($data['datos'] ?? []),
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
                'message' => 'Error al obtener registros por agrupaciones'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getRegistrosPorAgrupaciones:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener registros exitosos general
     */
    public function getRegistros(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $params = [
                'page' => $request->get('page', 0),
                'size' => $request->get('size', 20),
                'estatusABuscar' => 'TODOS'
            ];

            if ($request->has('inicio')) {
                $params['inicio'] = $request->get('inicio');
            }
            if ($request->has('fin')) {
                $params['fin'] = $request->get('fin');
            }

            // Agrupaciones - convertir a idsAgrupaciones
            if ($request->has('idsAgrupaciones')) {
                $idsAgrupaciones = $request->get('idsAgrupaciones');
                if (is_string($idsAgrupaciones) && strpos($idsAgrupaciones, ',') !== false) {
                    $idsAgrupaciones = explode(',', $idsAgrupaciones);
                }
                $params['idsAgrupaciones'] = $idsAgrupaciones;
            } elseif ($request->has('agrupaciones')) {
                $agrupaciones = $request->get('agrupaciones');
                if (is_string($agrupaciones) && strpos($agrupaciones, ',') !== false) {
                    $agrupaciones = explode(',', $agrupaciones);
                }
                $params['idsAgrupaciones'] = $agrupaciones;
            }

            Log::info('Obteniendo registros exitosos:', $params);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/reporteria/registrosexitsos/usuario', $params);

            if ($response->successful()) {
                $data = $response->json();

                return response()->json([
                    'success' => true,
                    'data' => $this->transformarRegistros($data['datos'] ?? []),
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
                'message' => 'Error al obtener registros'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getRegistros:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Transformar los registros al formato esperado por la vista
     */
    private function transformarRegistros($registros)
    {
        $resultado = [];

        foreach ($registros as $registro) {
            $agrupacionesNombres = [];
            $agrupacionesClaves = [];

            if (isset($registro['agrupaciones']) && is_array($registro['agrupaciones'])) {
                foreach ($registro['agrupaciones'] as $agrupacion) {
                    $agrupacionesNombres[] = $agrupacion['nombre'];
                    $agrupacionesClaves[] = $agrupacion['clave'];
                }
            }

            $resultado[] = [
                'id' => $registro['id'],
                'usuario' => $registro['persona']['usuario'] ?? '',
                'nombre' => $registro['persona']['nombre'] ?? '',
                'turno' => $registro['turno'] ?? '',
                'agrupacion' => implode(', ', $agrupacionesNombres),
                'agrupaciones_claves' => $agrupacionesClaves,
                'fecha' => $registro['fecha'],
                'entrada' => $registro['entrada'],
                'salida' => $registro['salida'] ?? ''
            ];
        }

        return $resultado;
    }

    /**
     * Obtener token de sesión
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
