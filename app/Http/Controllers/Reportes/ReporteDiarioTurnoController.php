<?php

namespace App\Http\Controllers\Reportes;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class ReporteDiarioTurnoController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    /**
     * Obtener reporte diario por turno
     * GET /reporteria/diario/turno
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function getReporteDiarioTurno(Request $request)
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
            $url = $this->apiUrl . '/reporteria/diario/turno?';
            $url .= "page=" . $page;
            $url .= "&size=" . $size;
            $url .= "&inicio=" . urlencode($inicio);
            $url .= "&fin=" . urlencode($fin);

            // Agregar filtro de agrupaciones (múltiples)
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

            // Agregar filtro de turno (opcional)
            if ($request->has('idTurno')) {
                $url .= "&idTurno=" . (int) $request->idTurno;
            }

            Log::info('Obteniendo reporte diario por turno - URL:', ['url' => $url]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($url);

            if ($response->successful()) {
                $data = $response->json();

                return response()->json([
                    'success' => true,
                    'fechas' => $data['fechas'] ?? [],
                    'tipos' => $data['tipos'] ?? [],
                    'datos' => $data['datos'] ?? [],
                    'clave' => $data['clave'] ?? '',
                    'nombre' => $data['nombre'] ?? '',
                    'agrupacionClave' => $data['agrupacionClave'] ?? '',
                    'agrupacionNombre' => $data['agrupacionNombre'] ?? '',
                    'pagination' => [
                        'paginaActual' => $data['paginaActual'] ?? 0,
                        'totalRegistros' => $data['totalRegistros'] ?? 0,
                        'totalPaginas' => $data['totalPaginas'] ?? 0,
                        'esUltima' => $data['esUltima'] ?? true
                    ]
                ]);
            }

            Log::error('Error al obtener reporte diario por turno:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener reporte diario por turno'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getReporteDiarioTurno:', ['error' => $e->getMessage()]);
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