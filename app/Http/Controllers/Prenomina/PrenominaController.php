<?php

namespace App\Http\Controllers\Prenomina;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;
use PhpOffice\PhpSpreadsheet\IOFactory;

class PrenominaController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    /**
     * Convertir fecha a formato YYYY-MM-DD
     * Soporta: DD/MM/YYYY, DD-MM-YYYY, YYYY-MM-DD
     */
    private function convertirFecha($fecha)
    {
        if (empty($fecha)) return null;

        $fecha = trim($fecha);

        // Ya viene en formato YYYY-MM-DD
        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $fecha)) {
            return $fecha;
        }

        // Formato DD/MM/YYYY
        if (preg_match('/^\d{2}\/\d{2}\/\d{4}$/', $fecha)) {
            $partes = explode('/', $fecha);
            return $partes[2] . '-' . $partes[1] . '-' . $partes[0];
        }

        // Formato DD-MM-YYYY
        if (preg_match('/^\d{2}-\d{2}-\d{4}$/', $fecha)) {
            $partes = explode('-', $fecha);
            return $partes[2] . '-' . $partes[1] . '-' . $partes[0];
        }

        // Formato DD/MM/YY (asumiendo 20YY)
        if (preg_match('/^\d{2}\/\d{2}\/\d{2}$/', $fecha)) {
            $partes = explode('/', $fecha);
            return '20' . $partes[2] . '-' . $partes[1] . '-' . $partes[0];
        }

        return null;
    }

    /**
     * Leer archivo Excel
     */
    private function leerExcel($file)
    {
        $spreadsheet = IOFactory::load($file->getPathname());
        $worksheet = $spreadsheet->getActiveSheet();
        return $worksheet->toArray();
    }

    /**
     * Leer archivo CSV
     */
    private function leerCSV($file)
    {
        $rows = [];
        if (($handle = fopen($file->getPathname(), "r")) !== FALSE) {
            while (($data = fgetcsv($handle, 1000, ",")) !== FALSE) {
                $rows[] = $data;
            }
            fclose($handle);
        }
        return $rows;
    }

    /**
     * Validar encabezado del archivo
     */
    private function validarEncabezado($header)
    {
        if (empty($header)) return false;

        $header0 = trim(strtolower($header[0] ?? ''));
        $header1 = trim(strtolower($header[1] ?? ''));
        $header2 = trim(strtolower($header[2] ?? ''));

        return (
            ($header0 === 'num_empleado' || $header0 === 'numero_empleado' || $header0 === 'empleado') &&
            ($header1 === 'fechadesde' || $header1 === 'fecha_desde' || $header1 === 'fechainicio') &&
            ($header2 === 'fechahasta' || $header2 === 'fecha_hasta' || $header2 === 'fechafin')
        );
    }

    /**
     * Obtener token de autenticación
     */
    private function getToken()
    {
        $token = Session::get('Token_JWT');
        return $token ? str_replace('Bearer ', '', $token) : null;
    }

    /**
     * Carga masiva - Leer archivo
     */
    public function cargaMasivaLeer(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            if (!$request->hasFile('archivo')) {
                return response()->json(['success' => false, 'message' => 'No se recibió archivo'], 400);
            }

            $file = $request->file('archivo');
            $extension = strtolower($file->getClientOriginalExtension());

            if (!in_array($extension, ['xlsx', 'xls', 'csv'])) {
                return response()->json(['success' => false, 'message' => 'Formato no válido. Use .xlsx, .xls o .csv'], 400);
            }

            if ($file->getSize() > 5 * 1024 * 1024) {
                return response()->json(['success' => false, 'message' => 'El archivo no puede ser mayor a 5MB'], 400);
            }

            // Leer datos
            if ($extension === 'csv') {
                $rows = $this->leerCSV($file);
            } else {
                $rows = $this->leerExcel($file);
            }

            if (empty($rows)) {
                return response()->json(['success' => false, 'message' => 'El archivo está vacío'], 400);
            }

            // Validar encabezado
            $header = array_shift($rows);
            if (!$this->validarEncabezado($header)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Encabezado incorrecto. Debe ser: Num_Empleado, FechaDesde, FechaHasta'
                ], 400);
            }

            $datos = [];
            $errores = [];
            $filasOmitidas = 0;

            foreach ($rows as $index => $row) {
                if (empty(array_filter($row))) continue;

                $numeroEmpleado = trim($row[0] ?? '');
                $fechaInicioOriginal = trim($row[1] ?? '');
                $fechaFinOriginal = trim($row[2] ?? '');

                $fechaInicio = $this->convertirFecha($fechaInicioOriginal);
                $fechaFin = $this->convertirFecha($fechaFinOriginal);

                $erroresFila = [];

                if (empty($numeroEmpleado)) {
                    $erroresFila[] = 'Número de empleado requerido';
                }

                if (empty($fechaInicioOriginal)) {
                    $erroresFila[] = 'Fecha inicio requerida';
                } elseif (!$fechaInicio) {
                    $erroresFila[] = "Formato de fecha inicio inválido: {$fechaInicioOriginal} (use DD/MM/YYYY o YYYY-MM-DD)";
                }

                if (empty($fechaFinOriginal)) {
                    $erroresFila[] = 'Fecha fin requerida';
                } elseif (!$fechaFin) {
                    $erroresFila[] = "Formato de fecha fin inválido: {$fechaFinOriginal} (use DD/MM/YYYY o YYYY-MM-DD)";
                }

                if (count($erroresFila) > 0) {
                    $errores[] = [
                        'fila' => $index + 2,
                        'errores' => $erroresFila
                    ];
                    $filasOmitidas++;
                } else {
                    $datos[] = [
                        'numeroEmpleado' => $numeroEmpleado,
                        'fechaInicio' => $fechaInicio,
                        'fechaFin' => $fechaFin
                    ];
                }
            }

            return response()->json([
                'success' => true,
                'data' => $datos,
                'errores' => $errores,
                'total' => count($datos),
                'filas_omitidas' => $filasOmitidas,
                'message' => "Se procesaron " . count($datos) . " registros válidos, {$filasOmitidas} filas omitidas"
            ]);
        } catch (\Exception $e) {
            Log::error('Error en cargaMasivaLeer:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error al procesar el archivo: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Descargar plantilla de ejemplo
     */
    public function descargarPlantilla()
    {
        try {
            $spreadsheet = new \PhpOffice\PhpSpreadsheet\Spreadsheet();
            $sheet = $spreadsheet->getActiveSheet();

            // Encabezados
            $sheet->setCellValue('A1', 'Num_Empleado');
            $sheet->setCellValue('B1', 'FechaDesde');
            $sheet->setCellValue('C1', 'FechaHasta');

            // Estilos
            $sheet->getStyle('A1:C1')->getFont()->setBold(true);
            $sheet->getStyle('A1:C1')->getFill()
                ->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)
                ->getStartColor()->setARGB('FFE0E0E0');

            // Anchos de columna
            $sheet->getColumnDimension('A')->setWidth(15);
            $sheet->getColumnDimension('B')->setWidth(15);
            $sheet->getColumnDimension('C')->setWidth(15);

            $writer = new \PhpOffice\PhpSpreadsheet\Writer\Xlsx($spreadsheet);
            $filename = 'plantilla_carga_registros.xlsx';

            header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            header('Content-Disposition: attachment;filename="' . $filename . '"');
            header('Cache-Control: max-age=0');

            $writer->save('php://output');
            exit;
        } catch (\Exception $e) {
            Log::error('Error al descargar plantilla:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error al generar plantilla'], 500);
        }
    }

    /**
     * Procesar la carga (WebSocket)
     */
    public function cargaMasivaProcesar(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $datos = $request->input('registros', []);
            if (empty($datos)) {
                return response()->json(['success' => false, 'message' => 'No hay datos para procesar'], 400);
            }

            // Enviar a la API Java (o procesar aquí)
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout($this->timeout)->post($this->apiUrl . '/prenomina/carga-masiva', [
                'registros' => $datos
            ]);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Procesamiento iniciado',
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al procesar los datos'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en cargaMasivaProcesar:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }
}
