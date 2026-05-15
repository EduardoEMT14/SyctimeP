<?php

namespace App\Http\Controllers\Reportes;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class ReporteHorizontalController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion/reporteria/detalladohorizontal';

    /**
     * Muestra la vista principal
     */
    public function index()
    {
        return view('reportes.horizontal-detallado');
    }

    /**
     * Obtiene los catálogos necesarios para los filtros
     */
    public function catalogos()
    {
        try {
            // Aumentar el tiempo máximo de ejecución
            set_time_limit(0);

            $token = $this->getToken();
            if (!$token) return $this->unauthorizedResponse();

            $razones = $this->fetchCatalogo('/catalogo/razon_social', $token);
            $puestos = $this->fetchCatalogo('/catalogo/puestos', $token);
            $nominas = $this->fetchCatalogo('/catalogo/nomina', $token);
            $agrupaciones = $this->fetchCatalogo('/catalogo/agrupaciones', $token);

            return response()->json([
                'success' => true,
                'data' => [
                    'razones_sociales' => $razones,
                    'puestos'          => $puestos,
                    'tipos_nomina'     => $nominas,
                    'agrupaciones'     => $agrupaciones
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Error en catalogos horizontal:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al cargar catálogos');
        }
    }

    /**
     * Consulta por múltiples usuarios (con parámetros repetidos)
     */
    public function porUsuarios(Request $request)
    {
        try {
            // Aumentar el tiempo máximo de ejecución
            set_time_limit(0);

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

            $size = $request->has('size') ? intval($request->size) : 20;
            $page = $request->has('page') ? intval($request->page) : 0;

            // Construir URL base
            $url = $this->apiUrl . '/usuarios?';
            $url .= "page=" . $page;
            $url .= "&size=" . $size;
            $url .= "&inicio=" . urlencode($request->inicio);

            if ($request->has('fin') && $request->fin) {
                $url .= "&fin=" . urlencode($request->fin);
            }

            // 🔥 Convertir string de usuarios a parámetros repetidos (igual que en vertical)
            if ($request->has('usuarios') && !empty($request->usuarios)) {
                $ids = explode(',', $request->usuarios);
                foreach ($ids as $id) {
                    $url .= "&usuarios=" . (int) trim($id);
                }
            }

            Log::info('URL porUsuarios horizontal:', ['url' => $url]);

            $response = Http::withToken($token)
                ->get($url);

            if ($response->successful()) {
                $data = $response->json();
                return response()->json([
                    'success' => true,
                    'datos' => $data['datos'] ?? [],
                    'fechas' => $data['fechas'] ?? [],
                    'totalRegistros' => $data['totalRegistros'] ?? 0,
                    'totalPaginas' => $data['totalPaginas'] ?? 0,
                    'paginaActual' => $data['paginaActual'] ?? 0,
                    'esUltima' => $data['esUltima'] ?? true
                ]);
            }

            return $this->errorResponse('Error en la consulta', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en porUsuarios horizontal: ' . $e->getMessage());
            return $this->serverErrorResponse('Error de conexión');
        }
    }

    /**
     * Consulta por un usuario específico
     */
    public function porUsuario(Request $request)
    {
        return $this->ejecutarConsulta('/usuario', $request, ['idUsuario']);
    }

    /**
     * Consulta por razón social y tipo de nómina
     */
    public function porRazonSocialNomina(Request $request)
    {
        return $this->ejecutarConsulta('/razonsocial_nomina', $request, ['idRazonSocial', 'tipoNomina']);
    }

    /**
     * Consulta por agrupaciones (con parámetros repetidos)
     */
    public function porAgrupaciones(Request $request)
    {
        try {
            // Aumentar el tiempo máximo de ejecución
            set_time_limit(0);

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

            $size = $request->has('size') ? intval($request->size) : 20;
            $page = $request->has('page') ? intval($request->page) : 0;

            // Construir URL base
            $url = $this->apiUrl . '/agrupaciones?';
            $url .= "page=" . $page;
            $url .= "&size=" . $size;
            $url .= "&inicio=" . urlencode($request->inicio);

            if ($request->has('fin') && $request->fin) {
                $url .= "&fin=" . urlencode($request->fin);
            }

            // 🔥 Convertir string de agrupaciones a parámetros repetidos (igual que en vertical)
            if ($request->has('agrupaciones') && !empty($request->agrupaciones)) {
                $ids = explode(',', $request->agrupaciones);
                foreach ($ids as $id) {
                    $url .= "&agrupaciones=" . (int) trim($id);
                }
            }

            Log::info('URL porAgrupaciones horizontal:', ['url' => $url]);

            $response = Http::withToken($token)
                ->get($url);

            if ($response->successful()) {
                $data = $response->json();
                return response()->json([
                    'success' => true,
                    'datos' => $data['datos'] ?? [],
                    'fechas' => $data['fechas'] ?? [],
                    'totalRegistros' => $data['totalRegistros'] ?? 0,
                    'totalPaginas' => $data['totalPaginas'] ?? 0,
                    'paginaActual' => $data['paginaActual'] ?? 0,
                    'esUltima' => $data['esUltima'] ?? true
                ]);
            }

            return $this->errorResponse('Error en la consulta', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en porAgrupaciones horizontal: ' . $e->getMessage());
            return $this->serverErrorResponse('Error de conexión');
        }
    }

    /**
     * Método genérico para ejecutar las consultas (para endpoints que no requieren múltiples parámetros)
     */
    private function ejecutarConsulta($endpoint, Request $request, $extraParams = [])
    {
        try {
            // Aumentar el tiempo máximo de ejecución
            set_time_limit(0);

            $token = $this->getToken();
            if (!$token) return $this->unauthorizedResponse();

            $params = [
                'page' => (int)$request->get('page', 0),
                'size' => (int)$request->get('size', 20),
                'inicio' => $request->get('inicio'),
                'fin' => $request->get('fin'),
            ];

            foreach ($extraParams as $p) {
                if ($request->has($p)) {
                    $params[$p] = $request->get($p);
                }
            }

            $response = Http::withToken($token)
                ->get($this->apiUrl . $endpoint, $params);

            if ($response->successful()) {
                $data = $response->json();
                return response()->json([
                    'success' => true,
                    'datos' => $data['datos'] ?? [],
                    'fechas' => $data['fechas'] ?? [],
                    'totalRegistros' => $data['totalRegistros'] ?? 0,
                    'totalPaginas' => $data['totalPaginas'] ?? 0,
                    'paginaActual' => $data['paginaActual'] ?? 0,
                    'esUltima' => $data['esUltima'] ?? true
                ]);
            }

            return $this->errorResponse('Error en la consulta: ' . $endpoint, $response->status());
        } catch (\Exception $e) {
            Log::error("Error en $endpoint horizontal:", ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error de conexión');
        }
    }

    /**
     * Auxiliar para catálogos
     */
    private function fetchCatalogo($endpoint, $token)
    {
        set_time_limit(0);

        $response = Http::withToken($token)
            ->get($this->apiUrl . $endpoint);

        if ($response->successful()) {
            $data = $response->json();
            if (is_array($data) && !isset($data['success'])) {
                return $data;
            }
            if (isset($data['data']) && is_array($data['data'])) {
                return $data['data'];
            }
            return [];
        }

        return [];
    }

    /**
     * Métodos de soporte
     */
    private function getToken()
    {
        $token = Session::get('Token_JWT');
        return $token ? str_replace('Bearer ', '', $token) : null;
    }

    private function unauthorizedResponse()
    {
        return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
    }

    private function errorResponse($message, $status)
    {
        return response()->json(['success' => false, 'message' => $message], $status);
    }

    private function serverErrorResponse($message)
    {
        return response()->json(['success' => false, 'message' => $message], 500);
    }
}
