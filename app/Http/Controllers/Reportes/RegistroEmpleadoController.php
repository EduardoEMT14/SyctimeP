<?php

namespace App\Http\Controllers\Reportes;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class RegistroEmpleadoController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    /**
     * Obtener registros de asistencia de un empleado
     * GET /reporteria/registroempleado/registros
     */
    public function getRegistros(Request $request)
    {
        return $this->obtenerReporteEmpleado('/reporteria/registroempleado/registros', $request);
    }

    /**
     * Obtener tiempo laborado de un empleado
     * GET /reporteria/registroempleado/tiempo_laborado
     */
    public function getTiempoLaborado(Request $request)
    {
        return $this->obtenerReporteEmpleado('/reporteria/registroempleado/tiempo_laborado', $request);
    }

    /**
     * Obtener tiempo extra de un empleado
     * GET /reporteria/registroempleado/tiempo_extra
     */
    public function getTiempoExtra(Request $request)
    {
        return $this->obtenerReporteEmpleado('/reporteria/registroempleado/tiempo_extra', $request);
    }

    /**
     * Obtener retardos de un empleado
     * GET /reporteria/registroempleado/retardos
     */
    public function getRetardos(Request $request)
    {
        return $this->obtenerReporteEmpleado('/reporteria/registroempleado/retardos', $request);
    }

    /**
     * Obtener faltas de un empleado
     * GET /reporteria/registroempleado/faltas
     */
    public function getFaltas(Request $request)
    {
        return $this->obtenerReporteEmpleado('/reporteria/registroempleado/faltas', $request);
    }

    /**
     * Obtener permisos de un empleado
     * GET /reporteria/registroempleado/permisos
     */
    public function getPermisos(Request $request)
    {
        return $this->obtenerReporteEmpleado('/reporteria/registroempleado/permisos', $request);
    }

    /**
     * Obtener vacaciones de un empleado
     * GET /reporteria/registroempleado/vacaciones
     */
    public function getVacaciones(Request $request)
    {
        return $this->obtenerReporteEmpleado('/reporteria/registroempleado/vacaciones', $request);
    }

    /**
     * Obtener registros de comedor de un empleado
     * GET /reporteria/registroempleado/comedor
     */
    public function getComedor(Request $request)
    {
        return $this->obtenerReporteEmpleado('/reporteria/registroempleado/comedor', $request);
    }

    /**
     * Obtener días festivos (no requiere idUsuario)
     * GET /reporteria/registroempleado/dias_festivos
     */
    public function getDiasFestivos(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $inicio = $request->get('inicio');
            $fin = $request->get('fin');

            if (!$inicio || !$fin) {
                return response()->json([
                    'success' => false,
                    'message' => 'Fechas de inicio y fin son requeridas'
                ], 400);
            }

            $params = [
                'inicio' => $inicio,
                'fin' => $fin
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/reporteria/registroempleado/dias_festivos', $params);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener días festivos'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getDiasFestivos:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Método genérico para obtener reportes de empleado
     */
    private function obtenerReporteEmpleado($endpoint, Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $inicio = $request->get('inicio');
            $fin = $request->get('fin');
            $idUsuario = $request->get('idUsuario');

            if (!$inicio || !$fin) {
                return response()->json([
                    'success' => false,
                    'message' => 'Fechas de inicio y fin son requeridas'
                ], 400);
            }

            if (!$idUsuario) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID de usuario es requerido'
                ], 400);
            }

            $params = [
                'page' => $request->get('page', 0),
                'size' => $request->get('size', 20),
                'inicio' => $inicio,
                'fin' => $fin,
                'idUsuario' => $idUsuario
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . $endpoint, $params);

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

            Log::error("Error al obtener reporte {$endpoint}:", [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener reporte'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error("Error en {$endpoint}:", ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    private function getToken()
    {
        $token = Session::get('Token_JWT');
        return $token ? str_replace('Bearer ', '', $token) : null;
    }

    private function unauthorizedResponse()
    {
        return response()->json([
            'success' => false,
            'message' => 'Sesión no válida'
        ], 401);
    }
}