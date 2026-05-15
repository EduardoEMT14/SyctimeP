<?php

namespace App\Http\Controllers\Cargas;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;
use Illuminate\Support\Facades\Validator;
use PhpOffice\PhpSpreadsheet\IOFactory;

class IncapacidadMasivoController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    /**
     * Vista para cargas masivas de incapacidades
     */
    public function index()
    {
        return view('solicitudes.incapacidades-masivo');
    }

    /**
     * Carga masiva de incapacidades (creación)
     * POST /incapacidades/masivo
     */
    public function storeMasivo(Request $request)
    {
        try {
            // Validar campos requeridos
            $validator = Validator::make($request->all(), [
                'folio' => 'nullable|string',
                'numEmpleado' => 'required|string',
                'fechaDesde' => 'required|date',
                'fechaHasta' => 'required|date',
                'claveIncapacidad' => 'required|string',
                'incapacidad' => 'required|string'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Error de validación',
                    'errors' => $validator->errors()
                ], 422);
            }

            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Preparar datos para la API
            $data = [
                'folio' => $request->folio ?? '',
                'numEmpleado' => $request->numEmpleado,
                'fechaDesde' => $request->fechaDesde,
                'fechaHasta' => $request->fechaHasta,
                'claveIncapacidad' => $request->claveIncapacidad,
                'incapacidad' => $request->incapacidad
            ];

            Log::info('Carga masiva de incapacidad:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->post($this->apiUrl . '/incapacidades/masivo', $data);

            if ($response->successful()) {
                $data = $response->json();

                return response()->json([
                    'success' => true,
                    'message' => 'Incapacidad creada exitosamente',
                    'data' => $data
                ]);
            }

            // Manejar errores específicos
            if ($response->status() == 400) {
                $errorData = $response->json();
                return response()->json([
                    'success' => false,
                    'message' => $errorData['mensaje'] ?? 'Error en la solicitud',
                    'errors' => $errorData['errores'] ?? null
                ], 400);
            }

            if ($response->status() == 404) {
                return response()->json([
                    'success' => false,
                    'message' => 'Empleado o incapacidad no encontrada'
                ], 404);
            }

            if ($response->status() == 409) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ya existe una incapacidad para este período'
                ], 409);
            }

            return $this->errorResponse('Error al crear incapacidad masiva', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en storeMasivo:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al crear incapacidad masiva');
        }
    }

    /**
     * Carga masiva de múltiples incapacidades (para procesar archivos)
     * POST /incapacidades/masivo/multiple
     */
    public function storeMultipleMasivo(Request $request)
    {
        try {
            // Validar que sea un array de incapacidades
            $validator = Validator::make($request->all(), [
                'incapacidades' => 'required|array',
                'incapacidades.*.folio' => 'nullable|string',
                'incapacidades.*.numEmpleado' => 'required|string',
                'incapacidades.*.fechaDesde' => 'required|date',
                'incapacidades.*.fechaHasta' => 'required|date',
                'incapacidades.*.claveIncapacidad' => 'required|string',
                'incapacidades.*.incapacidad' => 'required|string'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Error de validación',
                    'errors' => $validator->errors()
                ], 422);
            }

            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $resultados = [];
            $errores = [];

            // Procesar cada incapacidad individualmente
            foreach ($request->incapacidades as $index => $incapacidad) {
                try {
                    $data = [
                        'folio' => $incapacidad['folio'] ?? '',
                        'numEmpleado' => $incapacidad['numEmpleado'],
                        'fechaDesde' => $incapacidad['fechaDesde'],
                        'fechaHasta' => $incapacidad['fechaHasta'],
                        'claveIncapacidad' => $incapacidad['claveIncapacidad'],
                        'incapacidad' => $incapacidad['incapacidad']
                    ];

                    $response = Http::withHeaders([
                        'Authorization' => 'Bearer ' . $token,
                        'Accept' => 'application/json',
                        'Content-Type' => 'application/json'
                    ])
                        ->timeout($this->timeout)
                        ->post($this->apiUrl . '/incapacidades/masivo', $data);

                    if ($response->successful()) {
                        $resultados[] = [
                            'index' => $index,
                            'success' => true,
                            'data' => $response->json(),
                            'empleado' => $incapacidad['numEmpleado']
                        ];
                    } else {
                        $errorData = $response->json();
                        $errores[] = [
                            'index' => $index,
                            'empleado' => $incapacidad['numEmpleado'],
                            'error' => $errorData['mensaje'] ?? 'Error HTTP: ' . $response->status(),
                            'detalles' => $errorData['errores'] ?? null
                        ];
                    }
                } catch (\Exception $e) {
                    $errores[] = [
                        'index' => $index,
                        'empleado' => $incapacidad['numEmpleado'],
                        'error' => $e->getMessage()
                    ];
                }
            }

            return response()->json([
                'success' => true,
                'message' => 'Procesamiento completado',
                'total' => count($request->incapacidades),
                'exitosos' => count($resultados),
                'fallidos' => count($errores),
                'resultados' => $resultados,
                'errores' => $errores
            ]);
        } catch (\Exception $e) {
            Log::error('Error en storeMultipleMasivo:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al procesar incapacidades masivas');
        }
    }

    /**
     * Leer archivo Excel para carga masiva
     */
    public function leerArchivoExcel(Request $request)
    {
        try {
            $request->validate([
                'archivo' => 'required|file|mimes:xlsx,xls,csv|max:5120'
            ]);

            $archivo = $request->file('archivo');
            $datos = $this->procesarExcel($archivo);

            return response()->json([
                'success' => true,
                'data' => $datos,
                'total' => count($datos)
            ]);
        } catch (\Exception $e) {
            Log::error('Error leyendo archivo Excel:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error al procesar el archivo: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Procesar archivo Excel y extraer datos
     */
    private function procesarExcel($archivo)
    {
        $spreadsheet = IOFactory::load($archivo->getPathname());
        $worksheet = $spreadsheet->getActiveSheet();
        $rows = $worksheet->toArray();

        // Eliminar encabezados (primera fila)
        $encabezados = array_shift($rows);

        $datos = [];

        foreach ($rows as $fila) {
            // Saltar filas vacías
            if (empty(array_filter($fila))) {
                continue;
            }

            // Mapear columnas según tu plantilla:
            // Columna A (0) = Folio (opcional)
            // Columna B (1) = Número Empleado
            // Columna C (2) = Fecha Desde
            // Columna D (3) = Fecha Hasta
            // Columna E (4) = Clave Incapacidad
            // Columna F (5) = Incapacidad

            $datos[] = [
                'folio' => trim($fila[0] ?? ''),
                'numEmpleado' => trim($fila[1] ?? ''),
                'fechaDesde' => $this->formatearFecha($fila[2] ?? ''),
                'fechaHasta' => $this->formatearFecha($fila[3] ?? ''),
                'claveIncapacidad' => trim($fila[4] ?? ''),
                'incapacidad' => trim($fila[5] ?? '')
            ];
        }

        return $datos;
    }

    /**
     * Formatear fecha desde Excel o string a YYYY-MM-DD
     */
    private function formatearFecha($fecha)
    {
        if (empty($fecha)) {
            return '';
        }

        // Si es número de Excel (ej: 44927)
        if (is_numeric($fecha)) {
            $unix = ($fecha - 25569) * 86400;
            return date('Y-m-d', $unix);
        }

        // Si es string, intentar parsear
        try {
            $date = new \DateTime($fecha);
            return $date->format('Y-m-d');
        } catch (\Exception $e) {
            return $fecha;
        }
    }

    /**
     * Descargar plantilla de ejemplo
     */
    public function descargarPlantilla()
    {
        try {
            // Crear archivo Excel temporal
            $spreadsheet = new \PhpOffice\PhpSpreadsheet\Spreadsheet();
            $sheet = $spreadsheet->getActiveSheet();

            // Encabezados
            $sheet->setCellValue('A1', 'FOLIO');
            $sheet->setCellValue('B1', 'NUMERO EMPLEADO');
            $sheet->setCellValue('C1', 'FECHA DESDE');
            $sheet->setCellValue('D1', 'FECHA HASTA');
            $sheet->setCellValue('E1', 'CLAVE INCAPACIDAD');
            $sheet->setCellValue('F1', 'INCAPACIDAD');

            // Estilo de encabezados
            $headerStyle = [
                'font' => ['bold' => true],
                'fill' => [
                    'fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
                    'startColor' => ['rgb' => '4472C4']
                ],
                'font' => ['color' => ['rgb' => 'FFFFFF']]
            ];
            $sheet->getStyle('A1:F1')->applyFromArray($headerStyle);

            // Ejemplo de datos
            $sheet->setCellValue('A2', 'FOL-001');
            $sheet->setCellValue('B2', 'EMP001');
            $sheet->setCellValue('C2', '2026-04-12');
            $sheet->setCellValue('D2', '2026-04-15');
            $sheet->setCellValue('E2', 'INC001');
            $sheet->setCellValue('F2', 'Incapacidad general');

            // Autoajustar columnas
            foreach (range('A', 'F') as $col) {
                $sheet->getColumnDimension($col)->setAutoSize(true);
            }

            // Descargar
            $writer = IOFactory::createWriter($spreadsheet, 'Xlsx');
            header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            header('Content-Disposition: attachment; filename="plantilla_incapacidades.xlsx"');
            $writer->save('php://output');
            exit;
        } catch (\Exception $e) {
            Log::error('Error generando plantilla:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error al generar la plantilla'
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

    /**
     * Respuesta para no autorizado
     */
    private function unauthorizedResponse()
    {
        return response()->json([
            'success' => false,
            'message' => 'Sesión no válida o expirada'
        ], 401);
    }

    /**
     * Respuesta para error de API
     */
    private function errorResponse($message, $status)
    {
        return response()->json([
            'success' => false,
            'message' => $message
        ], $status);
    }

    /**
     * Respuesta para error del servidor
     */
    private function serverErrorResponse($message)
    {
        Log::error($message);
        return response()->json([
            'success' => false,
            'message' => 'Error de conexión con el servidor'
        ], 500);
    }
}