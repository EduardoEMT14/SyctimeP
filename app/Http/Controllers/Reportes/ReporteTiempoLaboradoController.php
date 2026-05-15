<?php

namespace App\Http\Controllers\Reportes;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class ReporteTiempoLaboradoController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    /**
     * Obtener reporte de tiempo laborado
     * GET /reporteria/tiempolaborado
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function getReporteTiempoLaborado(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Validar fechas requeridas
            $inicio = $request->get('inicio');
            $fin = $request->get('fin');

            if (!$inicio) {
                return response()->json([
                    'success' => false,
                    'message' => 'La fecha de inicio es requerida'
                ], 422);
            }

            if (!$fin) {
                return response()->json([
                    'success' => false,
                    'message' => 'La fecha de fin es requerida'
                ], 422);
            }

            // Parámetros de paginación
            $page = $request->has('page') ? intval($request->page) : 0;
            $size = $request->has('size') ? intval($request->size) : 100;

            // Construir URL base
            $url = $this->apiUrl . '/reporteria/tiempolaborado?';
            $url .= "page=" . $page;
            $url .= "&size=" . $size;
            $url .= "&inicio=" . urlencode($inicio);
            $url .= "&fin=" . urlencode($fin);

            // ✅ Agregar filtro de agrupaciones (múltiples)
            if ($request->has('idAgrupaciones')) {
                $idsAgrupaciones = $request->get('idAgrupaciones');

                if (is_string($idsAgrupaciones) && strpos($idsAgrupaciones, ',') !== false) {
                    $idsAgrupaciones = explode(',', $idsAgrupaciones);
                }

                if (is_array($idsAgrupaciones)) {
                    foreach ($idsAgrupaciones as $id) {
                        $url .= "&idAgrupaciones=" . (int) $id;
                    }
                } else if ($idsAgrupaciones) {
                    $url .= "&idAgrupaciones=" . (int) $idsAgrupaciones;
                }
            }

            // ✅ Agregar filtro de usuarios (múltiples)
            if ($request->has('idUsuarios')) {
                $idsUsuarios = $request->get('idUsuarios');

                if (is_string($idsUsuarios) && strpos($idsUsuarios, ',') !== false) {
                    $idsUsuarios = explode(',', $idsUsuarios);
                }

                if (is_array($idsUsuarios)) {
                    foreach ($idsUsuarios as $id) {
                        $url .= "&idUsuarios=" . (int) $id;
                    }
                } else if ($idsUsuarios) {
                    $url .= "&idUsuarios=" . (int) $idsUsuarios;
                }
            }

            Log::info('Obteniendo reporte tiempo laborado - URL:', ['url' => $url]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($url);

            if ($response->successful()) {
                $data = $response->json();

                return response()->json([
                    'success' => true,
                    'datos' => $data['datos'] ?? [],
                    'fechas' => $data['fechas'] ?? [],
                    'titulos' => $data['titulos'] ?? [],
                    'paginaActual' => $data['paginaActual'] ?? 0,
                    'totalRegistros' => $data['totalRegistros'] ?? 0,
                    'totalPaginas' => $data['totalPaginas'] ?? 0,
                    'esUltima' => $data['esUltima'] ?? true
                ]);
            }

            Log::error('Error al obtener reporte tiempo laborado:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener reporte tiempo laborado'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getReporteTiempoLaborado:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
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
            'message' => 'Sesión no válida o expirada'
        ], 401);
    }
}