<?php

namespace App\Http\Controllers\Configuracion;

use App\Http\Controllers\Controller;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Color;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Session;
use Illuminate\Support\Facades\Log;

class PlantillaEmpleadoController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    public function descargarPlantilla()
    {
        try {
            $spreadsheet = new Spreadsheet();
            $sheet = $spreadsheet->getActiveSheet();
            
            $sheet->setTitle('Plantilla Empleados');
            
            $this->configurarEncabezados($sheet);
            $this->configurarEstilos($sheet);
            $this->agregarEjemplos($sheet);
            $this->agregarInstrucciones($spreadsheet);
            $this->agregarCatalogosDisponibles($spreadsheet);
            
            $sheet->freezePane('A2');
            
            foreach(range('A', 'X') as $columna) {
                $sheet->getColumnDimension($columna)->setAutoSize(true);
            }
            
            $writer = new Xlsx($spreadsheet);
            
            header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            header('Content-Disposition: attachment; filename="plantilla_carga_empleados.xlsx"');
            header('Cache-Control: max-age=0');
            
            $writer->save('php://output');
            exit;
            
        } catch (\Exception $e) {
            Log::error('Error generando plantilla: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error al generar plantilla'
            ], 500);
        }
    }
    
    private function configurarEncabezados($sheet)
    {
        $encabezados = [
            'A1' => 'NOMBRE*',
            'B1' => 'APELLIDO PATERNO*',
            'C1' => 'APELLIDO MATERNO',
            'D1' => 'FECHA NACIMIENTO*',
            'E1' => 'CURP*',
            'F1' => 'RFC',
            'G1' => 'NSS',
            'H1' => 'CORREO PERSONAL',
            'I1' => 'TELÉFONO',
            'J1' => 'GÉNERO',
            'K1' => 'ESTADO CIVIL',
            'L1' => 'RAZÓN SOCIAL*',
            'M1' => 'REGISTRO PATRONAL*',
            'N1' => 'PUESTO*',
            'O1' => 'TURNO*',
            'P1' => 'TIPO NÓMINA*',
            'Q1' => 'TIPO EMPLEADO*',
            'R1' => 'POLÍTICA VACACIONES*',
            'S1' => 'SALARIO DIARIO*',
            'T1' => 'FECHA INGRESO*',
            'U1' => 'FORMA PAGO',
            'V1' => 'BANCO',
            'W1' => 'CLABE',
            'X1' => 'NÚMERO TARJETA'
        ];
        
        foreach ($encabezados as $celda => $texto) {
            $sheet->setCellValue($celda, $texto);
        }
        
        $sheet->getStyle('A1:X1')->getFont()->setBold(true)->setSize(11);
        $sheet->getStyle('A1:X1')->getAlignment()
            ->setHorizontal(Alignment::HORIZONTAL_CENTER)
            ->setVertical(Alignment::VERTICAL_CENTER);
        $sheet->getStyle('A1:X1')->getFill()
            ->setFillType(Fill::FILL_SOLID)
            ->getStartColor()->setARGB('FF4472C4');
        $sheet->getStyle('A1:X1')->getFont()->getColor()->setARGB('FFFFFFFF');
        
        $sheet->getStyle('A1:X1')->getBorders()->getAllBorders()
            ->setBorderStyle(Border::BORDER_THIN)
            ->getColor()->setARGB('FF000000');
    }
    
    private function configurarEstilos($sheet)
    {
        $requiredColumns = ['A', 'B', 'D', 'E', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T'];
        
        foreach ($requiredColumns as $col) {
            $sheet->getStyle($col . '1')->getFill()
                ->setFillType(Fill::FILL_SOLID)
                ->getStartColor()->setARGB('FFFF6B6B');
        }
        
        $catalogoColumns = ['J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'U', 'V'];
        
        foreach ($catalogoColumns as $col) {
            $sheet->getStyle($col . '1')->getFont()->getColor()->setARGB('FFFFFF00');
        }
    }
    
    private function agregarEjemplos($sheet)
    {
        $sheet->setCellValue('A2', 'JUAN');
        $sheet->setCellValue('B2', 'PÉREZ');
        $sheet->setCellValue('C2', 'GARCÍA');
        $sheet->setCellValue('D2', '1990-05-15');
        $sheet->setCellValue('E2', 'PEJG900515HDFRRN01');
        $sheet->setCellValue('F2', 'PEGJ900515');
        $sheet->setCellValue('G2', '12345678901');
        $sheet->setCellValue('H2', 'juan.perez@ejemplo.com');
        $sheet->setCellValue('I2', '5512345678');
        $sheet->setCellValue('J2', 'Masculino');
        $sheet->setCellValue('K2', 'Casado');
        $sheet->setCellValue('L2', 'MI EMPRESA SA DE CV');
        $sheet->setCellValue('M2', 'REGISTRO PATRONAL 001');
        $sheet->setCellValue('N2', 'GERENTE DE VENTAS');
        $sheet->setCellValue('O2', 'MATUTINO');
        $sheet->setCellValue('P2', 'QUINCENAL');
        $sheet->setCellValue('Q2', 'BASE');
        $sheet->setCellValue('R2', 'VACACIONES 2024');
        $sheet->setCellValue('S2', '500.00');
        $sheet->setCellValue('T2', '2025-01-01');
        $sheet->setCellValue('U2', 'Transferencia');
        $sheet->setCellValue('V2', 'BBVA');
        $sheet->setCellValue('W2', '012345678901234567');
        $sheet->setCellValue('X2', '1234567812345678');
        
        $sheet->setCellValue('A3', 'MARÍA');
        $sheet->setCellValue('B3', 'LÓPEZ');
        $sheet->setCellValue('C3', 'MARTÍNEZ');
        $sheet->setCellValue('D3', '1988-10-22');
        $sheet->setCellValue('E3', 'LOMM881022MDFRRN04');
        $sheet->setCellValue('F3', 'LOMJ881022');
        $sheet->setCellValue('G3', '98765432109');
        $sheet->setCellValue('H3', 'maria.lopez@ejemplo.com');
        $sheet->setCellValue('I3', '5598765432');
        $sheet->setCellValue('J3', 'Femenino');
        $sheet->setCellValue('K3', 'Soltero');
        $sheet->setCellValue('L3', 'MI EMPRESA SA DE CV');
        $sheet->setCellValue('M3', 'REGISTRO PATRONAL 001');
        $sheet->setCellValue('N3', 'ANALISTA');
        $sheet->setCellValue('O3', 'VESPERTINO');
        $sheet->setCellValue('P3', 'SEMANAL');
        $sheet->setCellValue('Q3', 'TEMPORAL');
        $sheet->setCellValue('R3', 'VACACIONES 2024');
        $sheet->setCellValue('S3', '350.00');
        $sheet->setCellValue('T3', '2025-02-15');
        $sheet->setCellValue('U3', 'Efectivo');
        $sheet->setCellValue('V3', '');
        $sheet->setCellValue('W3', '');
        $sheet->setCellValue('X3', '');
        
        $sheet->getStyle('A2:X3')->getFont()->setSize(10);
        $sheet->getStyle('A2:X3')->getAlignment()
            ->setHorizontal(Alignment::HORIZONTAL_LEFT)
            ->setVertical(Alignment::VERTICAL_CENTER);
        $sheet->getStyle('A2:X3')->getBorders()->getAllBorders()
            ->setBorderStyle(Border::BORDER_THIN)
            ->getColor()->setARGB('FFCCCCCC');
    }
    
    private function agregarInstrucciones($spreadsheet)
    {
        $sheetInstrucciones = $spreadsheet->createSheet();
        $sheetInstrucciones->setTitle('INSTRUCCIONES');
        
        $sheetInstrucciones->setCellValue('A1', 'INSTRUCCIONES PARA CARGA MASIVA DE EMPLEADOS');
        $sheetInstrucciones->getStyle('A1')->getFont()->setBold(true)->setSize(14);
        
        $instrucciones = [
            '',
            '1. COLUMNAS OBLIGATORIAS (*):',
            '   - NOMBRE, APELLIDO PATERNO, FECHA NACIMIENTO, CURP',
            '   - RAZÓN SOCIAL, REGISTRO PATRONAL, PUESTO, TURNO',
            '   - TIPO NÓMINA, TIPO EMPLEADO, POLÍTICA VACACIONES',
            '   - SALARIO DIARIO, FECHA INGRESO',
            '',
            '2. CAMPOS DE CATÁLOGO:',
            '   - Los campos sombreados en amarillo en la plantilla principal deben coincidir EXACTAMENTE',
            '   con los nombres registrados en el sistema (incluyendo mayúsculas, acentos y espacios)',
            '',
            '3. MÚLTIPLES RELACIONES LABORALES:',
            '   - Un mismo empleado puede tener varias relaciones laborales',
            '   - Para agregar más relaciones, duplica las filas con los mismos datos personales',
            '   - Cambia solo los datos laborales (Razón Social, Puesto, Salario, etc.)',
            '',
            '4. FORMATOS DE FECHAS:',
            '   - Usar formato YYYY-MM-DD (ejemplo: 2025-01-15)',
            '',
            '5. FORMATOS NUMÉRICOS:',
            '   - Salario Diario: usar punto decimal (ejemplo: 500.00)',
            '',
            '6. VALIDACIONES:',
            '   - Al cargar el archivo, el sistema validará que todos los catálogos existan',
            '   - Si algún valor no existe en el catálogo, se marcará como error',
            '   - Puedes corregir manualmente los valores en la tabla antes de procesar',
            '',
            '7. PROCESAMIENTO:',
            '   - Cada empleado se guarda individualmente',
            '   - Si un empleado tiene error, continúa con los siguientes',
            '   - Al final se muestra un reporte con resultados',
            '',
            '8. EJEMPLO:',
            '   - Las filas 2 y 3 contienen ejemplos que puedes eliminar antes de cargar'
        ];
        
        $fila = 2;
        foreach ($instrucciones as $texto) {
            $sheetInstrucciones->setCellValue('A' . $fila, $texto);
            $fila++;
        }
        
        $sheetInstrucciones->getColumnDimension('A')->setWidth(80);
        $sheetInstrucciones->getStyle('A1:A' . ($fila-1))->getAlignment()
            ->setWrapText(true)
            ->setVertical(Alignment::VERTICAL_TOP);
    }
    
    private function agregarCatalogosDisponibles($spreadsheet)
    {
        try {
            $token = Session::get('Token_JWT');
            $token = $token ? str_replace('Bearer ', '', $token) : null;
            
            if (!$token) return;
            
            $catalogosNecesarios = [
                'GENERO', 'ESTADOCIVIL', 'RAZONSOCIAL', 'REGISTROPATRONAL',
                'PUESTO', 'TURNO', 'TIPONOMINA', 'TIPOEMPLEADO',
                'VACACIONES', 'FORMAPAGO', 'BANCO'
            ];
            
            $sheetCatalogos = $spreadsheet->createSheet();
            $sheetCatalogos->setTitle('CATÁLOGOS REFERENCIA');
            
            $sheetCatalogos->setCellValue('A1', 'CATÁLOGO');
            $sheetCatalogos->setCellValue('B1', 'VALORES DISPONIBLES');
            $sheetCatalogos->getStyle('A1:B1')->getFont()->setBold(true);
            $sheetCatalogos->getStyle('A1:B1')->getFill()
                ->setFillType(Fill::FILL_SOLID)
                ->getStartColor()->setARGB('FF4472C4');
            $sheetCatalogos->getStyle('A1:B1')->getFont()->getColor()->setARGB('FFFFFFFF');
            
            $fila = 2;
            
            foreach ($catalogosNecesarios as $catalogo) {
                try {
                    $response = Http::withHeaders([
                        'Authorization' => 'Bearer ' . $token,
                        'Accept' => 'application/json'
                    ])->timeout($this->timeout)->get($this->apiUrl . '/catalogos/fijos/' . $catalogo);
                    
                    if (!$response->successful()) {
                        $response = Http::withHeaders([
                            'Authorization' => 'Bearer ' . $token,
                            'Accept' => 'application/json'
                        ])->timeout($this->timeout)->get($this->apiUrl . '/catalogos/editables/' . $catalogo);
                    }
                    
                    if ($response->successful()) {
                        $datos = $response->json();
                        $valores = [];
                        
                        if (is_array($datos)) {
                            foreach ($datos as $item) {
                                $nombre = $item['nombre'] ?? $item['descripcion'] ?? $item['clave'] ?? '';
                                if ($nombre) {
                                    $valores[] = $nombre;
                                }
                            }
                        }
                        
                        $sheetCatalogos->setCellValue('A' . $fila, $catalogo);
                        $sheetCatalogos->setCellValue('B' . $fila, implode(', ', $valores));
                        $sheetCatalogos->getStyle('B' . $fila)->getAlignment()->setWrapText(true);
                        $fila++;
                    }
                } catch (\Exception $e) {
                    $sheetCatalogos->setCellValue('A' . $fila, $catalogo);
                    $sheetCatalogos->setCellValue('B' . $fila, 'Error al cargar catálogo');
                    $fila++;
                }
            }
            
            $sheetCatalogos->getColumnDimension('A')->setWidth(25);
            $sheetCatalogos->getColumnDimension('B')->setWidth(60);
            
        } catch (\Exception $e) {
            Log::error('Error agregando catálogos a plantilla: ' . $e->getMessage());
        }
    }
}