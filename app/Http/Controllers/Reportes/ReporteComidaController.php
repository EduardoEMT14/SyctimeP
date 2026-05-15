<?php

namespace App\Http\Controllers\Reportes;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class ReporteComidaController extends Controller
{
    // Endpoint base para el reporte de comida
    private $apiUrl = 'http://localhost:8080/api/administracion/reporteria/detalladoComida';

    // Usamos los mismos catálogos del reporte vertical
    private $catalogosUrl = 'http://localhost:8080/api/administracion/reporteria/detalladovertical';

    /**
     * Muestra la vista principal
     */
    public function index()
    {
        return view('reportes.comida');
    }

    /**
     * Obtiene los catálogos necesarios para los filtros
     * Reutilizando los del reporte vertical
     */
    public function catalogos()
    {
        try {
            set_time_limit(0);

            $token = $this->getToken();
            if (!$token) return $this->unauthorizedResponse();

            // Consultar catálogos usando los mismos endpoints del vertical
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
            Log::error('Error en catalogos comida:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al cargar catálogos');
        }
    }

    /**
     * Consulta filtrando por usuarios
     */
    public function porUsuarios(Request $request)
    {
        try {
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
            $url = $this->apiUrl . '?';
            $url .= "page=" . $page;
            $url .= "&size=" . $size;
            $url .= "&inicio=" . urlencode($request->inicio);

            if ($request->has('fin') && $request->fin) {
                $url .= "&fin=" . urlencode($request->fin);
            }

            // Convertir string de usuarios a parámetros repetidos
            if ($request->has('usuarios') && !empty($request->usuarios)) {
                $ids = explode(',', $request->usuarios);
                foreach ($ids as $id) {
                    $url .= "&usuarios=" . (int) trim($id);
                }
            }

            Log::info('URL porUsuarios Comida:', ['url' => $url]);

            $response = Http::withToken($token)->get($url);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return $this->errorResponse('Error en la consulta', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en porUsuarios Comida: ' . $e->getMessage());
            return $this->serverErrorResponse('Error de conexión');
        }
    }

    /**
     * Consulta filtrando por agrupaciones
     */
    public function porAgrupaciones(Request $request)
    {
        try {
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

            $url = $this->apiUrl . '?';
            $url .= "page=" . $page;
            $url .= "&size=" . $size;
            $url .= "&inicio=" . urlencode($request->inicio);

            if ($request->has('fin') && $request->fin) {
                $url .= "&fin=" . urlencode($request->fin);
            }

            // Convertir string de agrupaciones a parámetros repetidos
            if ($request->has('agrupaciones') && !empty($request->agrupaciones)) {
                $ids = explode(',', $request->agrupaciones);
                foreach ($ids as $id) {
                    $url .= "&agrupaciones=" . (int) trim($id);
                }
            }

            Log::info('URL porAgrupaciones Comida:', ['url' => $url]);

            $response = Http::withToken($token)->get($url);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return $this->errorResponse('Error en la consulta', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en porAgrupaciones Comida: ' . $e->getMessage());
            return $this->serverErrorResponse('Error de conexión');
        }
    }

    /**
     * Consulta filtrando por razón social
     */
    public function porRazonSocial(Request $request)
    {
        try {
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

            $url = $this->apiUrl . '?';
            $url .= "page=" . $page;
            $url .= "&size=" . $size;
            $url .= "&inicio=" . urlencode($request->inicio);

            if ($request->has('fin') && $request->fin) {
                $url .= "&fin=" . urlencode($request->fin);
            }

            // Agregar razón social
            if ($request->has('razonSocial') && $request->razonSocial) {
                $url .= "&razonSocial=" . (int) $request->razonSocial;
            }

            Log::info('URL porRazonSocial Comida:', ['url' => $url]);

            $response = Http::withToken($token)->get($url);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return $this->errorResponse('Error en la consulta', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en porRazonSocial Comida: ' . $e->getMessage());
            return $this->serverErrorResponse('Error de conexión');
        }
    }

    /**
     * Consulta filtrando por tipo de nómina
     */
    public function porNomina(Request $request)
    {
        try {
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

            $url = $this->apiUrl . '?';
            $url .= "page=" . $page;
            $url .= "&size=" . $size;
            $url .= "&inicio=" . urlencode($request->inicio);

            if ($request->has('fin') && $request->fin) {
                $url .= "&fin=" . urlencode($request->fin);
            }

            // Agregar tipo de nómina
            if ($request->has('nomina') && $request->nomina) {
                $url .= "&nomina=" . (int) $request->nomina;
            }

            Log::info('URL porNomina Comida:', ['url' => $url]);

            $response = Http::withToken($token)->get($url);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return $this->errorResponse('Error en la consulta', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en porNomina Comida: ' . $e->getMessage());
            return $this->serverErrorResponse('Error de conexión');
        }
    }

    /**
     * Consulta combinada con múltiples filtros
     */
    public function consultaCombinada(Request $request)
    {
        try {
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

            $params = [
                'page' => $request->get('page', 0),
                'size' => $request->get('size', 20),
                'inicio' => $request->inicio,
            ];

            if ($request->has('fin') && $request->fin) {
                $params['fin'] = $request->fin;
            }

            if ($request->has('razonSocial') && $request->razonSocial) {
                $params['razonSocial'] = (int) $request->razonSocial;
            }

            if ($request->has('nomina') && $request->nomina) {
                $params['nomina'] = (int) $request->nomina;
            }

            if ($request->has('usuarios') && !empty($request->usuarios)) {
                $params['usuarios'] = explode(',', $request->usuarios);
            }

            if ($request->has('agrupaciones') && !empty($request->agrupaciones)) {
                $params['agrupaciones'] = explode(',', $request->agrupaciones);
            }

            Log::info('Consulta combinada Comida:', ['params' => $params]);

            $response = Http::withToken($token)->get($this->apiUrl, $params);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return $this->errorResponse('Error en la consulta', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en consultaCombinada Comida: ' . $e->getMessage());
            return $this->serverErrorResponse('Error de conexión');
        }
    }

    /**
     * Auxiliar para catálogos (usa la URL del vertical)
     */
    private function fetchCatalogo($endpoint, $token)
    {
        set_time_limit(0);

        $response = Http::withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json'
        ])->get($this->catalogosUrl . $endpoint);

        return $response->successful() ? $response->json() : [];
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
