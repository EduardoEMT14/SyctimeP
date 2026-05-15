<?php

namespace App\Http\Controllers\Configuracion;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;
use PhpOffice\PhpSpreadsheet\IOFactory;

class PuestoController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    // ==================== MÉTODOS EXISTENTES ====================

    public function getPuestos(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $page = (int) $request->query('page', 0);
            $size = (int) $request->query('size', 20);

            // SOLO el endpoint base, sin filtros
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/puestos', [
                'page' => $page,
                'size' => $size
            ]);

            if (!$response->successful()) {
                return response()->json(['success' => false, 'message' => 'Error al obtener puestos'], $response->status());
            }

            $data = $response->json();

            return response()->json([
                'success' => true,
                'data' => $data['datos'] ?? [],
                'pagination' => [
                    'totalRegistros' => $data['totalRegistros'] ?? 0,
                    'totalPaginas' => $data['totalPaginas'] ?? 0,
                    'paginaActual' => $data['paginaActual'] ?? 0,
                    'esUltima' => $data['esUltima'] ?? false
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Error en getPuestos:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    public function buscarPuestos(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            // Validar que se proporcione el término de búsqueda
            $buscar = $request->query('buscar');
            if (!$buscar || trim($buscar) === '') {
                return response()->json([
                    'success' => false,
                    'message' => 'El parámetro "buscar" es requerido'
                ], 422);
            }

            $page = (int) $request->query('page', 0);
            $size = (int) $request->query('size', 20);

            // Usar el endpoint específico de búsqueda
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/puestos/buscar_nombre_clave', [
                'page' => $page,
                'size' => $size,
                'buscar' => trim($buscar)
            ]);

            if (!$response->successful()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Error al buscar puestos'
                ], $response->status());
            }

            $data = $response->json();

            return response()->json([
                'success' => true,
                'data' => $data['datos'] ?? [],
                'pagination' => [
                    'totalRegistros' => $data['totalRegistros'] ?? 0,
                    'totalPaginas' => $data['totalPaginas'] ?? 0,
                    'paginaActual' => $data['paginaActual'] ?? 0,
                    'esUltima' => $data['esUltima'] ?? false
                ],
                'termino_busqueda' => $buscar
            ]);
        } catch (\Exception $e) {
            Log::error('Error en buscarPuestos:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    public function storePuesto(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json([
                    'success' => false,
                    'message' => 'Sesión no válida',
                    'error' => 'TOKEN_EXPIRED'
                ], 401);
            }

            if (!$request->clave || !$request->nombre) {
                return response()->json([
                    'success' => false,
                    'message' => 'Clave y nombre son requeridos',
                    'error' => 'VALIDATION_ERROR',
                    'errors' => [
                        'clave' => 'La clave es obligatoria',
                        'nombre' => 'El nombre es obligatorio'
                    ]
                ], 422);
            }

            $data = [
                'nombre' => $request->nombre,
                'clave' => $request->clave
            ];

            // 🔥 Enviar 0 si es "Sin Jefe", o el ID si tiene jefe
            if ($request->has('idJefe')) {
                $data['idJefe'] = (int) $request->idJefe;
            }

            Log::info('Creando puesto con datos:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout($this->timeout)->post($this->apiUrl . '/puestos', $data);

            if ($response->successful()) {
                $responseData = $response->json();
                return response()->json([
                    'success' => true,
                    'message' => 'Puesto guardado',
                    'idPuesto' => $responseData['idPuesto'] ?? null
                ]);
            }

            $errorBody = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorBody['mensaje'] ?? 'Error al guardar'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en storePuesto:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión con el servidor',
                'error' => 'CONNECTION_ERROR',
                'debug' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    public function updatePuesto(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            if (!$request->idPuesto) {
                return response()->json(['success' => false, 'message' => 'ID de puesto requerido'], 422);
            }

            $data = ['idPuesto' => (int) $request->idPuesto];

            if ($request->nombre) $data['nombre'] = $request->nombre;
            if ($request->clave) $data['clave'] = $request->clave;

            // 🔥 CAMBIO IMPORTANTE: Enviar 0 en lugar de null
            if ($request->has('idJefe')) {
                $data['idJefe'] = (int) $request->idJefe; // Esto enviará 0 si el valor es 0
            }

            Log::info('Actualizando puesto con datos:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/puestos', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Puesto actualizado',
                    'data' => $response->json()
                ]);
            }

            $errorBody = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorBody['mensaje'] ?? 'Error al guardar'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en updatePuesto:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    public function getPuestoById($id)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $response = Http::withHeaders(['Authorization' => 'Bearer ' . $token, 'Accept' => 'application/json'])
                ->timeout($this->timeout)
                ->get($this->apiUrl . '/puestos/' . $id);

            if (!$response->successful()) {
                return response()->json(['success' => false, 'message' => 'Puesto no encontrado'], 404);
            }

            $puestoData = $response->json();

            $responseAgrup = Http::withHeaders(['Authorization' => 'Bearer ' . $token, 'Accept' => 'application/json'])
                ->timeout($this->timeout)
                ->get($this->apiUrl . '/puestos/agrupaciones', ['idPuesto' => (int) $id]);

            if ($responseAgrup->successful()) {
                $agrupData = $responseAgrup->json();
                $puestoData['agrupaciones'] = $agrupData['agrupaciones'] ?? [];
            } else {
                $puestoData['agrupaciones'] = [];
            }

            return response()->json(['success' => true, 'data' => $puestoData]);
        } catch (\Exception $e) {
            Log::error('Error en getPuestoById:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    public function asignarAgrupacion(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            if (!$request->idPuesto || !$request->idAgrup) {
                return response()->json(['success' => false, 'message' => 'idPuesto e idAgrup requeridos'], 422);
            }

            $data = [
                'puesto' => ['idPuesto' => (int) $request->idPuesto],
                'agrupaciones' => [['idAgrup' => (int) $request->idAgrup]]
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout($this->timeout)->post($this->apiUrl . '/puestos/agrupaciones', $data);

            if ($response->successful()) {
                return response()->json(['success' => true, 'message' => 'Agrupación asignada']);
            }

            $errorBody = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorBody['mensaje'] ?? 'Error al guardar'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en asignarAgrupacion:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    public function darBajaPuesto(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            if (!$request->has('idPuesto') || !$request->idPuesto) {
                return response()->json(['success' => false, 'message' => 'ID de puesto requerido'], 422);
            }

            $data = ['idPuesto' => (int) $request->idPuesto];

            Log::info('Dando de baja puesto:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/puestos/baja', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Puesto dado de baja correctamente'
                ]);
            }

            $errorBody = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorBody['mensaje'] ?? 'Error al dar de baja'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en darBajaPuesto:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    /**
     * Dar de baja una agrupación de un puesto (eliminar relación)
     * PATCH /puestos/agrupaciones/baja
     */
    public function darBajaAgrupacionPuesto(Request $request)
    {

        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            if (!$request->has('puesto') || !isset($request->puesto['idPuesto'])) {
                return response()->json(['success' => false, 'message' => 'ID de puesto requerido'], 422);
            }

            if (!$request->has('agrupaciones') || empty($request->agrupaciones)) {
                return response()->json(['success' => false, 'message' => 'Agrupaciones requeridas'], 422);
            }

            $data = [
                'puesto' => ['idPuesto' => (int) $request->puesto['idPuesto']],
                'agrupaciones' => []
            ];

            foreach ($request->agrupaciones as $agrup) {
                $data['agrupaciones'][] = ['idAgrup' => (int) $agrup['idAgrup']];
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/puestos/agrupaciones', $data);


            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Agrupación eliminada correctamente'
                ]);
            }

            $errorBody = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorBody['mensaje'] ?? 'Error al guardar'
            ], $response->status());
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage()
            ], 500);
        }
    }
    // ==================== NUEVOS MÉTODOS PARA CARGA MASIVA ====================

    /**
     * Descargar plantilla Excel para carga masiva
     */
    public function descargarPlantilla()
    {
        try {
            $spreadsheet = new \PhpOffice\PhpSpreadsheet\Spreadsheet();
            $sheet = $spreadsheet->getActiveSheet();

            // Encabezados
            $sheet->setCellValue('A1', 'Clave_Puesto');
            $sheet->setCellValue('B1', 'Nombre_Puesto');
            $sheet->setCellValue('C1', 'Nombre_Puesto_Jefe');
            $sheet->setCellValue('D1', 'Clave_Agrupaciones');

            // Estilos
            $sheet->getStyle('A1:D1')->getFont()->setBold(true);
            $sheet->getStyle('A1:D1')->getFill()->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)->getStartColor()->setARGB('FFE0E0E0');

            // Anchos de columna
            $sheet->getColumnDimension('A')->setWidth(20);
            $sheet->getColumnDimension('B')->setWidth(30);
            $sheet->getColumnDimension('C')->setWidth(30);
            $sheet->getColumnDimension('D')->setWidth(30);

            // Crear archivo
            $writer = new \PhpOffice\PhpSpreadsheet\Writer\Xlsx($spreadsheet);
            $filename = 'plantilla_puestos.xlsx';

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
     * Leer archivo Excel/CSV y validar datos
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
            if (!$this->validarEncabezadoPuestos($header)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Encabezado incorrecto. Debe ser: Clave_Puesto, Nombre_Puesto, Nombre_Puesto_Jefe, Clave_Agrupaciones'
                ], 400);
            }

            // Obtener catálogos de agrupaciones existentes
            $agrupacionesExistentes = $this->getAgrupaciones();
            $agrupacionesMap = [];
            foreach ($agrupacionesExistentes as $agrup) {
                $agrupacionesMap[strtolower($agrup['clave'])] = $agrup['idAgrup'];
                $agrupacionesMap[strtolower($agrup['nombre'])] = $agrup['idAgrup'];
            }

            // Obtener puestos existentes para validar jefes
            $puestosExistentes = $this->getPuestosExistentes();
            $puestosMap = [];
            foreach ($puestosExistentes as $puesto) {
                $puestosMap[strtolower($puesto['nombre'])] = $puesto['idPuesto'];
                $puestosMap[strtolower($puesto['clave'])] = $puesto['idPuesto'];
            }

            $datosValidos = [];
            $errores = [];
            $filasOmitidas = 0;

            foreach ($rows as $index => $row) {
                if (empty(array_filter($row))) continue;

                $clave = trim($row[0] ?? '');
                $nombre = trim($row[1] ?? '');
                $nombreJefe = trim($row[2] ?? '');
                $clavesAgrupaciones = trim($row[3] ?? '');

                $erroresFila = [];

                // Validar campos requeridos
                if (empty($clave)) $erroresFila[] = 'Clave requerida';
                if (empty($nombre)) $erroresFila[] = 'Nombre requerido';

                // Validar que no exista ya el puesto
                if (!empty($clave) && isset($puestosMap[strtolower($clave)])) {
                    $erroresFila[] = "Clave '{$clave}' ya existe";
                }
                if (!empty($nombre) && isset($puestosMap[strtolower($nombre)])) {
                    $erroresFila[] = "Nombre '{$nombre}' ya existe";
                }

                // Validar puesto jefe
                $idJefe = null;
                if (!empty($nombreJefe)) {
                    if (isset($puestosMap[strtolower($nombreJefe)])) {
                        $idJefe = $puestosMap[strtolower($nombreJefe)];
                    } else {
                        $erroresFila[] = "Puesto jefe '{$nombreJefe}' no existe";
                    }
                }

                // Validar agrupaciones
                $agrupacionesIds = [];
                if (!empty($clavesAgrupaciones)) {
                    $agrupacionesList = explode(',', $clavesAgrupaciones);
                    foreach ($agrupacionesList as $agrupClave) {
                        $agrupClave = trim($agrupClave);
                        if (isset($agrupacionesMap[strtolower($agrupClave)])) {
                            $agrupacionesIds[] = $agrupacionesMap[strtolower($agrupClave)];
                        } else {
                            $erroresFila[] = "Agrupación '{$agrupClave}' no existe";
                        }
                    }
                }

                if (count($erroresFila) > 0) {
                    $errores[] = [
                        'fila' => $index + 2,
                        'clave' => $clave,
                        'nombre' => $nombre,
                        'errores' => $erroresFila
                    ];
                    $filasOmitidas++;
                } else {
                    $datosValidos[] = [
                        'clave' => $clave,
                        'nombre' => $nombre,
                        'idJefe' => $idJefe,
                        'agrupaciones' => $agrupacionesIds
                    ];
                }
            }

            return response()->json([
                'success' => true,
                'data' => $datosValidos,
                'errores' => $errores,
                'total_validos' => count($datosValidos),
                'total_errores' => count($errores),
                'filas_omitidas' => $filasOmitidas
            ]);
        } catch (\Exception $e) {
            Log::error('Error en cargaMasivaLeer:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error al procesar el archivo: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Procesar y guardar los datos de carga masiva
     */
    public function cargaMasivaGuardar(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $datos = $request->input('datos', []);
            $tamanoLote = $request->input('tamanoLote', 5);

            if (empty($datos)) {
                return response()->json(['success' => false, 'message' => 'No hay datos para procesar'], 400);
            }

            $resultados = [
                'exitosos' => 0,
                'fallidos' => 0,
                'errores' => [],
                'detalle' => []
            ];

            // Procesar en lotes
            $lotes = array_chunk($datos, $tamanoLote);

            foreach ($lotes as $lote) {
                foreach ($lote as $puesto) {
                    try {
                        // Crear el puesto
                        $data = [
                            'nombre' => $puesto['nombre'],
                            'clave' => $puesto['clave']
                        ];
                        if ($puesto['idJefe']) {
                            $data['idJefe'] = (int) $puesto['idJefe'];
                        }

                        $response = Http::withHeaders([
                            'Authorization' => 'Bearer ' . $token,
                            'Accept' => 'application/json',
                            'Content-Type' => 'application/json'
                        ])->timeout($this->timeout)->put($this->apiUrl . '/puestos', $data);

                        if ($response->successful()) {
                            $responseData = $response->json();
                            $idPuesto = $responseData['idPuesto'] ?? null;

                            // Asignar agrupaciones
                            if ($idPuesto && !empty($puesto['agrupaciones'])) {
                                foreach ($puesto['agrupaciones'] as $idAgrup) {
                                    $agrupData = [
                                        'puesto' => ['idPuesto' => (int) $idPuesto],
                                        'agrupaciones' => [['idAgrup' => (int) $idAgrup]]
                                    ];

                                    Http::withHeaders([
                                        'Authorization' => 'Bearer ' . $token,
                                        'Accept' => 'application/json',
                                        'Content-Type' => 'application/json'
                                    ])->timeout($this->timeout)->put($this->apiUrl . '/puestos/agrupaciones', $agrupData);
                                }
                            }

                            $resultados['exitosos']++;
                            $resultados['detalle'][] = [
                                'puesto' => "{$puesto['clave']} - {$puesto['nombre']}",
                                'status' => 'exitoso',
                                'message' => 'Guardado correctamente'
                            ];
                        } else {
                            $resultados['fallidos']++;
                            $resultados['detalle'][] = [
                                'puesto' => "{$puesto['clave']} - {$puesto['nombre']}",
                                'status' => 'error',
                                'message' => $response->json()['message'] ?? 'Error al guardar'
                            ];
                        }
                    } catch (\Exception $e) {
                        $resultados['fallidos']++;
                        $resultados['detalle'][] = [
                            'puesto' => "{$puesto['clave']} - {$puesto['nombre']}",
                            'status' => 'error',
                            'message' => $e->getMessage()
                        ];
                    }
                }

                // Pequeña pausa entre lotes
                usleep(100000);
            }

            return response()->json([
                'success' => true,
                'exitosos' => $resultados['exitosos'],
                'fallidos' => $resultados['fallidos'],
                'detalle' => $resultados['detalle'],
                'message' => "Procesados {$resultados['exitosos']} puestos exitosamente, {$resultados['fallidos']} con errores"
            ]);
        } catch (\Exception $e) {
            Log::error('Error en cargaMasivaGuardar:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error al procesar la carga: ' . $e->getMessage()], 500);
        }
    }


    // ==================== MÉTODOS AUXILIARES ====================

    private function getToken()
    {
        $token = Session::get('Token_JWT');
        return $token ? str_replace('Bearer ', '', $token) : null;
    }

    private function leerExcel($file)
    {
        $spreadsheet = IOFactory::load($file->getPathname());
        $worksheet = $spreadsheet->getActiveSheet();
        return $worksheet->toArray();
    }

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

    private function validarEncabezadoPuestos($header)
    {
        if (empty($header)) return false;

        $header0 = trim(strtolower($header[0] ?? ''));
        $header1 = trim(strtolower($header[1] ?? ''));
        $header2 = trim(strtolower($header[2] ?? ''));
        $header3 = trim(strtolower($header[3] ?? ''));

        // Limpiar texto extra como "(Separado por comas)"
        $header3 = preg_replace('/\s*\([^)]+\)/', '', $header3);
        $header3 = trim($header3);

        return (
            ($header0 === 'clave_puesto' || $header0 === 'clave') &&
            ($header1 === 'nombre_puesto' || $header1 === 'nombre') &&
            ($header2 === 'nombre_puesto_jefe' || $header2 === 'puesto_jefe' || $header2 === 'jefe') &&
            ($header3 === 'clave_agrupaciones' || $header3 === 'agrupaciones' || $header3 === 'clave_agrupacion')
        );
    }

    private function getAgrupaciones()
    {
        try {
            $token = $this->getToken();
            if (!$token) return [];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/agrupaciones');

            if ($response->successful()) {
                $data = $response->json();
                $agrupaciones = [];
                foreach ($data as $catalogo) {
                    if (isset($catalogo['lista']) && is_array($catalogo['lista'])) {
                        foreach ($catalogo['lista'] as $item) {
                            $agrupaciones[] = [
                                'idAgrup' => $item['idAgrup'],
                                'clave' => $item['clave'],
                                'nombre' => $item['nombre']
                            ];
                        }
                    }
                }
                return $agrupaciones;
            }
            return [];
        } catch (\Exception $e) {
            Log::error('Error al obtener agrupaciones:', ['error' => $e->getMessage()]);
            return [];
        }
    }

    private function getPuestosExistentes()
    {
        try {
            $token = $this->getToken();
            if (!$token) return [];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/puestos', ['page' => 0, 'size' => 1000]);

            if ($response->successful()) {
                $data = $response->json();
                return $data['datos'] ?? [];
            }
            return [];
        } catch (\Exception $e) {
            Log::error('Error al obtener puestos existentes:', ['error' => $e->getMessage()]);
            return [];
        }
    }

    // ==================== MÉTODOS DE VISTA ====================

    public function index()
    {
        return view('configuracion.puestos.index');
    }

    public function create()
    {
        return view('configuracion.puestos.create');
    }

    public function edit($id)
    {
        return view('configuracion.puestos.edit', ['id' => $id]);
    }
}
