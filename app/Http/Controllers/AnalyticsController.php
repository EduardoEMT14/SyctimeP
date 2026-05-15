<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class AnalyticsController extends Controller
{
    private $microservicioUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    /**
     * Obtener el token JWT de la sesión
     */
    private function getAuthHeaders()
    {
        $jwtToken = session('Token_JWT');
        $jwtToken = str_replace('Bearer ', '', $jwtToken);

        return [
            'Authorization' => 'Bearer ' . $jwtToken,
            'Accept' => 'application/json',
            'Content-Type' => 'application/json'
        ];
    }

    /**
     * Validar permisos según tipo de dashboard
     */
    private function validatePermissions($tipo)
    {
        if ($tipo === 'equipo' && session('tipoUsuario') != 1) {
            abort(403, 'No autorizado para ver datos de equipo');
        }
        return true;
    }

    /**
     * Endpoint principal - Construye datos completos para el dashboard
     * GET /api/analytics/datos?tipo=personal&periodo=mes&fecha=2026-04-01&comparar=true
     */
    public function getDatosAnaliticos(Request $request)
    {
        $tipo = $request->input('tipo', 'personal');
        $periodo = $request->input('periodo', 'mes');
        $fecha = $request->input('fecha', date('Y-m-d'));
        $comparar = $request->input('comparar', true);

        try {
            $this->validatePermissions($tipo);
            $headers = $this->getAuthHeaders();
            $carbon = Carbon::parse($fecha);

            // Obtener rangos de fechas
            $rangosActual = $this->getRangosFechas($periodo, $fecha);
            $rangosAnterior = $comparar ? $this->getRangosFechas($periodo, $fecha, true) : null;

            // Obtener resumen de datos
            $resumen = $this->getResumenData($tipo, $rangosActual, $headers);

            // Obtener comparativa si se solicita
            $comparativa = null;
            if ($comparar && $rangosAnterior) {
                $resumenAnterior = $this->getResumenData($tipo, $rangosAnterior, $headers);
                $comparativa = $this->calcularComparativa($resumen, $resumenAnterior);
            }

            // Obtener distribución para gráficas (por semanas)
            $distribucion = $this->getDistribucionData($tipo, $carbon->year, $carbon->month, $headers);

            // Obtener evolución (últimos 6 meses)
            $evolucion = $this->getEvolucionData($tipo, $headers);

            return response()->json([
                'success' => true,
                'data' => [
                    'resumen' => $resumen,
                    'comparativa' => $comparativa,
                    'distribucion' => $distribucion,
                    'evolucion_asistencia' => $evolucion,
                    'rangos' => [
                        'actual' => $rangosActual,
                        'anterior' => $rangosAnterior
                    ],
                    'metadata' => [
                        'tipo' => $tipo,
                        'periodo' => $periodo,
                        'fecha_referencia' => $fecha,
                        'timestamp' => Carbon::now()->toISOString(),
                        'usuario_id' => session('idPersona'),
                        'tipo_usuario' => session('tipoUsuario')
                    ]
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Error en getDatosAnaliticos', [
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener datos',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Obtener resumen de datos (asistencias, retardos, faltas, etc)
     */
    private function getResumenData($tipo, $rangos, $headers)
    {
        $tipos = ['ASISTENCIAS', 'RETARDOS', 'FALTAS', 'PERMISOS', 'VACACIONES', 'FALTAS_JUSTIFICADOS'];
        $resultado = [];

        // Determinar endpoint según tipo
        $endpointPrefix = $tipo === 'personal' ? '/conteo/usuario/tipo/' : '/conteo/admin/tipo/';

        foreach ($tipos as $tipoConteo) {
            $valor = $this->getConteoPorTipo($endpointPrefix . $tipoConteo, $rangos['inicio'], $rangos['fin'], $headers);
            $resultado[strtolower($tipoConteo)] = $valor;
        }

        // Agregar total de empleados (solo para equipo)
        if ($tipo === 'equipo') {
            $resultado['total_empleados'] = $this->getTotalUsuarios($headers);

            // Calcular tasa de asistencia
            $totalAsistencias = $resultado['asistencias'] ?? 0;
            $totalEmpleados = $resultado['total_empleados'];
            $diasHabiles = $this->calcularDiasHabiles($rangos['inicio'], $rangos['fin']);
            $asistenciaEsperada = $totalEmpleados * $diasHabiles;
            $resultado['tasa_asistencia'] = $asistenciaEsperada > 0
                ? round(($totalAsistencias / $asistenciaEsperada) * 100, 1)
                : 0;
        }

        return $resultado;
    }

    /**
     * Obtener conteo por tipo desde el microservicio
     */
    private function getConteoPorTipo($endpoint, $inicio, $fin, $headers)
    {
        try {
            $url = $this->microservicioUrl . $endpoint;
            $response = Http::withHeaders($headers)
                ->timeout($this->timeout)
                ->get($url, [
                    'inicio' => $inicio,
                    'fin' => $fin
                ]);

            if ($response->successful()) {
                $data = $response->json();
                return $data['dato'] ?? 0;
            }

            Log::warning('Error al obtener conteo', [
                'endpoint' => $endpoint,
                'status' => $response->status()
            ]);
            return 0;
        } catch (\Exception $e) {
            Log::error('Error en getConteoPorTipo', [
                'endpoint' => $endpoint,
                'error' => $e->getMessage()
            ]);
            return 0;
        }
    }

    /**
     * Obtener total de usuarios (solo admin)
     */
    private function getTotalUsuarios($headers)
    {
        try {
            $response = Http::withHeaders($headers)
                ->timeout($this->timeout)
                ->get($this->microservicioUrl . '/conteo/usuarios');

            if ($response->successful()) {
                $data = $response->json();
                return $data['dato'] ?? 0;
            }
            return 0;
        } catch (\Exception $e) {
            Log::error('Error en getTotalUsuarios', ['error' => $e->getMessage()]);
            return 0;
        }
    }

    /**
     * Obtener distribución por semanas para gráficas
     */
    private function getDistribucionData($tipo, $anio, $mes, $headers)
    {
        try {
            $endpoint = $tipo === 'personal'
                ? '/conteo/usuario/asistencia/por_semana'
                : '/conteo/admin/asistencia/por_semana';

            $response = Http::withHeaders($headers)
                ->timeout($this->timeout)
                ->get($this->microservicioUrl . $endpoint, [
                    'anio' => $anio,
                    'mes' => $mes
                ]);

            if ($response->successful()) {
                $data = $response->json();
                return $this->formatDistribucionSemanal($data);
            }

            return $this->getEmptyDistribucion();
        } catch (\Exception $e) {
            Log::error('Error en getDistribucionData', ['error' => $e->getMessage()]);
            return $this->getEmptyDistribucion();
        }
    }

    /**
     * Formatear distribución semanal
     */
    private function formatDistribucionSemanal($data)
    {
        $semanas = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5'];
        $resultado = [];

        foreach ($data as $item) {
            $posicion = $item['posicion'] ?? 0;
            $cantidad = $item['cantidad'] ?? 0;

            if ($posicion >= 0 && $posicion < count($semanas)) {
                $resultado[] = [
                    'label' => $semanas[$posicion],
                    'valor' => $cantidad
                ];
            }
        }

        return $resultado;
    }

    /**
     * Obtener evolución de asistencia (últimos 6 meses)
     */
    private function getEvolucionData($tipo, $headers)
    {
        $resultado = [];
        $hoy = Carbon::now();

        for ($i = 5; $i >= 0; $i--) {
            $fecha = $hoy->copy()->subMonths($i);
            $anio = $fecha->year;
            $mes = $fecha->month;

            // Obtener datos del mes
            $inicioMes = $fecha->copy()->startOfMonth()->format('Y-m-d');
            $finMes = $fecha->copy()->endOfMonth()->format('Y-m-d');
            $diasHabiles = $this->calcularDiasHabiles($inicioMes, $finMes);

            // Obtener asistencias del mes
            $endpointPrefix = $tipo === 'personal' ? '/conteo/usuario/tipo/' : '/conteo/admin/tipo/';
            $asistencias = $this->getConteoPorTipo($endpointPrefix . 'ASISTENCIAS', $inicioMes, $finMes, $headers);

            // Calcular tasa de asistencia
            if ($tipo === 'personal') {
                $tasa = $diasHabiles > 0 ? round(($asistencias / $diasHabiles) * 100, 1) : 0;
                $resultado[] = [
                    'label' => $fecha->format('M Y'),
                    'valor' => $tasa,
                    'asistencia' => $asistencias,
                    'dias_habiles' => $diasHabiles
                ];
            } else {
                // Para equipo, necesitamos el total de empleados
                $totalEmpleados = $this->getTotalUsuarios($headers);
                $asistenciaEsperada = $totalEmpleados * $diasHabiles;
                $tasa = $asistenciaEsperada > 0 ? round(($asistencias / $asistenciaEsperada) * 100, 1) : 0;
                $resultado[] = [
                    'label' => $fecha->format('M Y'),
                    'valor' => $tasa,
                    'asistencia' => $asistencias,
                    'asistencia_esperada' => $asistenciaEsperada,
                    'dias_habiles' => $diasHabiles
                ];
            }
        }

        return $resultado;
    }

    /**
     * Calcular comparativa entre dos períodos
     */
    private function calcularComparativa($actual, $anterior)
    {
        $comparativa = [];
        $tipos = ['asistencias', 'retardos', 'faltas', 'permisos', 'vacaciones', 'faltas_justificados'];

        foreach ($tipos as $tipo) {
            $valorActual = $actual[$tipo] ?? 0;
            $valorAnterior = $anterior[$tipo] ?? 0;

            $diferencia = $valorActual - $valorAnterior;
            $porcentaje = $valorAnterior > 0 ? round(($diferencia / $valorAnterior) * 100, 1) : 0;

            $comparativa[strtoupper($tipo)] = [
                'actual' => $valorActual,
                'anterior' => $valorAnterior,
                'diferencia' => $diferencia,
                'porcentaje' => $porcentaje,
                'tendencia' => $diferencia > 0 ? 'up' : ($diferencia < 0 ? 'down' : 'stable')
            ];
        }

        return $comparativa;
    }

    /**
     * Obtener rangos de fechas según período
     */
    private function getRangosFechas($periodo, $fecha, $anterior = false)
    {
        $carbon = Carbon::parse($fecha);

        if ($anterior) {
            switch ($periodo) {
                case 'dia':
                    $carbon = $carbon->subDay();
                    break;
                case 'semana':
                    $carbon = $carbon->subWeek();
                    break;
                case 'mes':
                    $carbon = $carbon->subMonth();
                    break;
                case 'año':
                    $carbon = $carbon->subYear();
                    break;
            }
        }

        switch ($periodo) {
            case 'dia':
                return [
                    'inicio' => $carbon->format('Y-m-d'),
                    'fin' => $carbon->format('Y-m-d'),
                    'label' => $carbon->format('d/m/Y')
                ];
            case 'semana':
                $inicio = $carbon->copy()->startOfWeek();
                $fin = $carbon->copy()->endOfWeek();
                return [
                    'inicio' => $inicio->format('Y-m-d'),
                    'fin' => $fin->format('Y-m-d'),
                    'label' => "Semana " . $carbon->weekOfYear
                ];
            case 'mes':
                return [
                    'inicio' => $carbon->copy()->startOfMonth()->format('Y-m-d'),
                    'fin' => $carbon->copy()->endOfMonth()->format('Y-m-d'),
                    'label' => $carbon->format('F Y')
                ];
            case 'año':
                return [
                    'inicio' => $carbon->copy()->startOfYear()->format('Y-m-d'),
                    'fin' => $carbon->copy()->endOfYear()->format('Y-m-d'),
                    'label' => $carbon->format('Y')
                ];
            default:
                return [
                    'inicio' => $carbon->copy()->startOfMonth()->format('Y-m-d'),
                    'fin' => $carbon->copy()->endOfMonth()->format('Y-m-d'),
                    'label' => $carbon->format('F Y')
                ];
        }
    }

    /**
     * Calcular días hábiles entre dos fechas
     */
    private function calcularDiasHabiles($inicio, $fin)
    {
        $start = Carbon::parse($inicio);
        $end = Carbon::parse($fin);
        $diasHabiles = 0;

        while ($start <= $end) {
            if ($start->isWeekday()) {
                $diasHabiles++;
            }
            $start->addDay();
        }

        return $diasHabiles;
    }

    /**
     * Distribución vacía para cuando no hay datos
     */
    private function getEmptyDistribucion()
    {
        return [
            ['label' => 'Sem 1', 'valor' => 0],
            ['label' => 'Sem 2', 'valor' => 0],
            ['label' => 'Sem 3', 'valor' => 0],
            ['label' => 'Sem 4', 'valor' => 0]
        ];
    }
    
    // ==================== ENDPOINTS ESPECÍFICOS ====================

    /**
     * Obtener solo el resumen rápido
     * GET /api/analytics/resumen?tipo=personal&periodo=mes&fecha=2026-04-01
     */
    public function getResumen(Request $request)
    {
        $tipo = $request->input('tipo', 'personal');
        $periodo = $request->input('periodo', 'mes');
        $fecha = $request->input('fecha', date('Y-m-d'));

        try {
            $this->validatePermissions($tipo);
            $headers = $this->getAuthHeaders();
            $rangos = $this->getRangosFechas($periodo, $fecha);
            $resumen = $this->getResumenData($tipo, $rangos, $headers);

            return response()->json([
                'success' => true,
                'data' => $resumen
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener solo la evolución
     * GET /api/analytics/evolucion?tipo=personal&periodos=6
     */
    public function getEvolucion(Request $request)
    {
        $tipo = $request->input('tipo', 'personal');

        try {
            $this->validatePermissions($tipo);
            $headers = $this->getAuthHeaders();
            $evolucion = $this->getEvolucionData($tipo, $headers);

            return response()->json([
                'success' => true,
                'data' => $evolucion
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener solo la distribución
     * GET /api/analytics/distribucion?tipo=personal&anio=2026&mes=4
     */
    public function getDistribucion(Request $request)
    {
        $tipo = $request->input('tipo', 'personal');
        $anio = $request->input('anio', date('Y'));
        $mes = $request->input('mes', date('n'));

        try {
            $this->validatePermissions($tipo);
            $headers = $this->getAuthHeaders();
            $distribucion = $this->getDistribucionData($tipo, $anio, $mes, $headers);

            return response()->json([
                'success' => true,
                'data' => $distribucion
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener solo la comparativa
     * GET /api/analytics/comparativa?tipo=personal&periodo=mes&fecha=2026-04-01
     */
    public function getComparativa(Request $request)
    {
        $tipo = $request->input('tipo', 'personal');
        $periodo = $request->input('periodo', 'mes');
        $fecha = $request->input('fecha', date('Y-m-d'));

        try {
            $this->validatePermissions($tipo);
            $headers = $this->getAuthHeaders();

            $rangosActual = $this->getRangosFechas($periodo, $fecha);
            $rangosAnterior = $this->getRangosFechas($periodo, $fecha, true);

            $resumenActual = $this->getResumenData($tipo, $rangosActual, $headers);
            $resumenAnterior = $this->getResumenData($tipo, $rangosAnterior, $headers);

            $comparativa = $this->calcularComparativa($resumenActual, $resumenAnterior);

            return response()->json([
                'success' => true,
                'data' => $comparativa
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }
}