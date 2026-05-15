<?php

namespace App\Http\Controllers\Reportes;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Color;

class ReporteVerticalController extends Controller
{
    // Usamos la misma base que te funciona en FaltaController
    private $apiUrl = 'http://localhost:8080/api/administracion/reporteria/detalladovertical';

    /**
     * Muestra la vista principal
     */
    public function index()
    {
        return view('reportes.vertical');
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

            // Consultar catálogos usando la misma lógica de fetch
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
            Log::error('Error en catalogos vertical:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al cargar catálogos');
        }
    }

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

            // 🔥 Convertir string de usuarios a parámetros repetidos
            if ($request->has('usuarios') && !empty($request->usuarios)) {
                $ids = explode(',', $request->usuarios);
                foreach ($ids as $id) {
                    $url .= "&usuarios=" . (int) trim($id);
                }
            }

            Log::info('URL porUsuarios:', ['url' => $url]);

            $response = Http::withToken($token)
                ->get($url);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return $this->errorResponse('Error en la consulta', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en porUsuarios: ' . $e->getMessage());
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
     * Método genérico para ejecutar las consultas detalladas
     */
    private function ejecutarConsulta($endpoint, Request $request, $extraParams = [])
    {
        try {
            // Aumentar el tiempo máximo de ejecución
            set_time_limit(0);

            $token = $this->getToken();
            if (!$token) return $this->unauthorizedResponse();

            $params = [
                'page'   => $request->get('page', 0),
                'size'   => $request->get('size', 20),
                'inicio' => $request->get('inicio'),
                'fin'    => $request->get('fin'),
            ];

            foreach ($extraParams as $p) {
                if ($request->has($p)) $params[$p] = $request->get($p);
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->get($this->apiUrl . $endpoint, $params);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return $this->errorResponse('Error en la consulta: ' . $endpoint, $response->status());
        } catch (\Exception $e) {
            Log::error("Error en $endpoint:", ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error de conexión');
        }
    }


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

            $url = $this->apiUrl . '/agrupaciones?';
            $url .= "page=" . $page;
            $url .= "&size=" . $size;
            $url .= "&inicio=" . urlencode($request->inicio);

            if ($request->has('fin') && $request->fin) {
                $url .= "&fin=" . urlencode($request->fin);
            }

            // 🔥 Convertir string de agrupaciones a parámetros repetidos
            if ($request->has('agrupaciones') && !empty($request->agrupaciones)) {
                $ids = explode(',', $request->agrupaciones);
                foreach ($ids as $id) {
                    $url .= "&agrupaciones=" . (int) trim($id);
                }
            }

            Log::info('URL porAgrupaciones:', ['url' => $url]);

            $response = Http::withToken($token)
                ->get($url);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return $this->errorResponse('Error en la consulta', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en porAgrupaciones: ' . $e->getMessage());
            return $this->serverErrorResponse('Error de conexión');
        }
    }

    /**
     * Auxiliar para catálogos
     */
    private function fetchCatalogo($endpoint, $token)
    {
        set_time_limit(0);

        $response = Http::withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json'
        ])->get($this->apiUrl . $endpoint);

        return $response->successful() ? $response->json() : [];
    }

    public function exportarExcel(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            // 🔥 LOG PARA VER QUÉ PARÁMETROS LLEGAN
            Log::info('Parámetros recibidos en exportarExcel:', $request->all());

            // Verificar que lleguen las fechas
            if (!$request->has('inicio') || !$request->has('fin')) {
                return response()->json(['success' => false, 'message' => 'Fechas requeridas'], 422);
            }

            // Construir URL según el tipo de búsqueda
            $params = [
                'inicio' => $request->inicio,
                'fin' => $request->fin,
                'size' => 10000,
                'page' => 0
            ];

            // Detectar automáticamente qué tipo de búsqueda es
            if ($request->has('usuarios') && $request->usuarios) {
                $params['usuarios'] = $request->usuarios;
                $url = $this->apiUrl . '/reportes/vertical/usuarios';
            } elseif ($request->has('idRazonSocial') && $request->idRazonSocial && $request->has('tipoNomina')) {
                $params['idRazonSocial'] = $request->idRazonSocial;
                $params['tipoNomina'] = $request->tipoNomina;
                $url = $this->apiUrl . '/reportes/vertical/razon-social-nomina';
            } elseif ($request->has('agrupaciones') && $request->agrupaciones) {
                $params['agrupaciones'] = $request->agrupaciones;
                $url = $this->apiUrl . '/reportes/vertical/agrupaciones';
            } else {
                // Si no hay filtros específicos, usar usuarios vacío (error)
                return response()->json(['success' => false, 'message' => 'No se encontraron filtros de búsqueda'], 422);
            }

            // Obtener datos del microservicio
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->get($url, $params);

            $result = $response->json();
            $datos = $result['datos'] ?? [];

            if (empty($datos)) {
                return response()->json(['success' => false, 'message' => 'No hay datos para exportar'], 404);
            }

            // Crear Excel
            $spreadsheet = new \PhpOffice\PhpSpreadsheet\Spreadsheet();
            $sheet = $spreadsheet->getActiveSheet();

            // Encabezados
            $headers = ['A' => 'RAZÓN SOCIAL', 'B' => 'PUESTO', 'C' => 'AGRUPACIÓN 1', 'D' => 'AGRUPACIÓN 2', 'E' => 'TIPO NÓMINA', 'F' => 'NÚM. EMPLEADO', 'G' => 'NOMBRE', 'H' => 'APELLIDO PATERNO', 'I' => 'APELLIDO MATERNO', 'J' => 'FECHA', 'K' => 'ENTRADA', 'L' => 'COMEDOR', 'M' => 'SALIDA', 'N' => 'ESTATUS'];

            $headerStyle = [
                'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
                'fill' => ['fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID, 'startColor' => ['rgb' => 'FF613C']],
                'alignment' => ['horizontal' => 'center']
            ];

            foreach ($headers as $col => $header) {
                $sheet->setCellValue($col . '1', $header);
                $sheet->getStyle($col . '1')->applyFromArray($headerStyle);
            }

            // Datos
            $row = 2;
            foreach ($datos as $item) {
                $sheet->setCellValue('A' . $row, $item['razonSocial'] ?? '--');
                $sheet->setCellValue('B' . $row, $item['puesto'] ?? '--');
                $sheet->setCellValue('C' . $row, $item['agrupacion1'] ?? '--');
                $sheet->setCellValue('D' . $row, $item['agrupacion2'] ?? '--');
                $sheet->setCellValue('E' . $row, $item['tipoNomina'] ?? '--');
                $sheet->setCellValue('F' . $row, $item['numeroEmpleado'] ?? '--');
                $sheet->setCellValue('G' . $row, $item['nombre'] ?? '--');
                $sheet->setCellValue('H' . $row, $item['apellidoPaterno'] ?? '--');
                $sheet->setCellValue('I' . $row, $item['apellidoMaterno'] ?? '--');
                $sheet->setCellValue('J' . $row, $item['fecha'] ?? '--');
                $sheet->setCellValue('K' . $row, $item['entrada'] ?? '--');
                $sheet->setCellValue('L' . $row, $item['comedor'] ?? '--');
                $sheet->setCellValue('M' . $row, $item['salida'] ?? '--');
                $sheet->setCellValue('N' . $row, $item['estatus'] ?? 'NORMAL');

                // Aplicar colores
                if (isset($item['colorEntrada']) && $item['colorEntrada']) {
                    $color = str_replace('#', '', $item['colorEntrada']);
                    $sheet->getStyle('K' . $row)->getFill()->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)->getStartColor()->setRGB($color);
                }
                if (isset($item['colorComedor']) && $item['colorComedor']) {
                    $color = str_replace('#', '', $item['colorComedor']);
                    $sheet->getStyle('L' . $row)->getFill()->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)->getStartColor()->setRGB($color);
                }
                if (isset($item['colorSalida']) && $item['colorSalida']) {
                    $color = str_replace('#', '', $item['colorSalida']);
                    $sheet->getStyle('M' . $row)->getFill()->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)->getStartColor()->setRGB($color);
                }
                if (isset($item['colorEstatus']) && $item['colorEstatus']) {
                    $color = str_replace('#', '', $item['colorEstatus']);
                    $sheet->getStyle('N' . $row)->getFill()->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)->getStartColor()->setRGB($color);
                }
                $row++;
            }

            foreach (range('A', 'N') as $col) {
                $sheet->getColumnDimension($col)->setAutoSize(true);
            }

            $filename = 'reporte_vertical_' . date('Ymd_His') . '.xlsx';

            header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            header('Content-Disposition: attachment;filename="' . $filename . '"');
            header('Cache-Control: max-age=0');
            header('Access-Control-Allow-Origin: *');

            $writer = new \PhpOffice\PhpSpreadsheet\Writer\Xlsx($spreadsheet);
            $writer->save('php://output');
            exit;
        } catch (\Exception $e) {
            Log::error('Error exportando Excel:', ['error' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    /**
     * Métodos de soporte idénticos a FaltaController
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
