<?php

namespace App\Http\Controllers\Configuracion;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;
use PhpOffice\PhpSpreadsheet\IOFactory;

class AgrupacionController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    // ==================== MÉTODOS AUXILIARES ====================

    private function getToken()
    {
        $token = Session::get('Token_JWT');
        return $token ? str_replace('Bearer ', '', $token) : null;
    }

    // ==================== MÉTODOS PRINCIPALES ====================

    /**
     * Obtener todas las agrupaciones
     * GET /agrupaciones
     */
    public function getAgrupaciones()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/agrupaciones');

            if (!$response->successful()) {
                return response()->json(['success' => false, 'message' => 'Error al obtener agrupaciones'], $response->status());
            }

            $data = $response->json();

            return response()->json([
                'success' => true,
                'data' => $data
            ]);
        } catch (\Exception $e) {
            Log::error('Error en getAgrupaciones:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    /**
     * Obtener agrupación por ID
     * GET /agrupaciones/{id}
     */
    public function getAgrupacionById($id)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/agrupaciones');

            if (!$response->successful()) {
                return response()->json(['success' => false, 'message' => 'Error al obtener agrupaciones'], $response->status());
            }

            $agrupaciones = $response->json();
            $agrupacion = collect($agrupaciones)->firstWhere('idAgrupNombre', (int)$id);

            if ($agrupacion) {
                return response()->json([
                    'success' => true,
                    'data' => $agrupacion
                ]);
            }

            return response()->json(['success' => false, 'message' => 'Agrupación no encontrada'], 404);
        } catch (\Exception $e) {
            Log::error('Error en getAgrupacionById:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    /**
     * Crear nueva agrupación
     * POST /agrupaciones
     */
    public function storeAgrupacion(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            if (!$request->nombre) {
                return response()->json([
                    'success' => false,
                    'message' => 'El nombre del catálogo es requerido'
                ], 422);
            }

            if (empty($request->lista)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Debe agregar al menos una agrupación'
                ], 422);
            }

            $data = [
                'nombre' => $request->nombre,
                'lista' => $request->lista
            ];

            Log::info('Creando agrupación:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout($this->timeout)->post($this->apiUrl . '/agrupaciones', $data);

            if ($response->successful()) {
                $responseData = $response->json();
                return response()->json([
                    'success' => true,
                    'message' => 'Agrupación guardada correctamente',
                    'idAgrupNombre' => $responseData['idAgrupNombre'] ?? null
                ]);
            }

            $errorBody = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorBody['mensaje'] ?? 'Error al guardar la agrupación',
                'details' => $errorBody
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en storeAgrupacion:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    /**
     * Actualizar nombre de agrupación
     * PATCH /agrupaciones/nombre
     */
    public function updateAgrupacionNombre(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            if (!$request->idAgrupNombre || !$request->nombre) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID y nombre son requeridos'
                ], 422);
            }

            $data = [
                'idAgrupNombre' => (int) $request->idAgrupNombre,
                'nombre' => $request->nombre
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/agrupaciones/nombre', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Nombre actualizado correctamente'
                ]);
            }

            $errorBody = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorBody['mensaje'] ?? 'Error al actualizar el nombre'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en updateAgrupacionNombre:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    /**
     * Agregar elementos a agrupación existente
     * POST /agrupaciones/agrupacion
     */
    public function storeAgrupacionElemento(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            if (!$request->idAgrupNombre) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID de agrupación requerido'
                ], 422);
            }

            if (empty($request->lista)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Lista de elementos requerida'
                ], 422);
            }

            $data = [
                'idAgrupNombre' => (int) $request->idAgrupNombre,
                'nombre' => $request->nombre,
                'lista' => $request->lista
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout($this->timeout)->post($this->apiUrl . '/agrupaciones/agrupacion', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Elementos agregados correctamente'
                ]);
            }

            $errorBody = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorBody['mensaje'] ?? 'Error al agregar elementos'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en storeAgrupacionElemento:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    /**
     * Actualizar elemento individual
     * PATCH /agrupaciones/agrupacion
     */
    public function updateAgrupacionElemento(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            if (!$request->idAgrup) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID de elemento requerido'
                ], 422);
            }

            $data = [
                'idAgrup' => (int) $request->idAgrup,
                'clave' => $request->clave,
                'nombre' => $request->nombre
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/agrupaciones/agrupacion', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Elemento actualizado correctamente'
                ]);
            }

            $errorBody = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorBody['mensaje'] ?? 'Error al actualizar elemento'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en updateAgrupacionElemento:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    /**
     * Dar de baja agrupación completa (eliminación lógica)
     * PATCH /agrupaciones/agupacionnombre/baja/{idNombre}
     */
    public function darBajaAgrupacionNombre($idNombre)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $data = ['idAgrupNombre' => (int) $idNombre];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/agrupaciones/agupacionnombre/baja/' . $idNombre, $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Agrupación eliminada correctamente'
                ]);
            }

            $errorBody = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorBody['mensaje'] ?? 'Error al eliminar la agrupación',
                'details' => $errorBody
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en darBajaAgrupacionNombre:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    /**
     * Dar de baja elemento de agrupación (eliminación lógica)
     * PATCH /agrupaciones/agupacion/baja/{idNombre}
     */
    public function darBajaAgrupacionElemento(Request $request, $idNombre)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            if (!$request->has('idAgrup')) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID de elemento requerido'
                ], 422);
            }

            $data = [
                'idAgrup' => (int) $request->idAgrup,
                'clave' => $request->clave,
                'nombre' => $request->nombre,
                'grupoNombre' => $request->grupoNombre
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/agrupaciones/agupacion/baja/' . $idNombre, $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Elemento eliminado correctamente'
                ]);
            }

            $errorBody = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorBody['mensaje'] ?? 'Error al eliminar el elemento',
                'details' => $errorBody
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en darBajaAgrupacionElemento:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    /**
     * Obtener agrupaciones para filtros (formato simplificado)
     * GET /agrupaciones/para_filtros
     */
    public function getAgrupacionesParaFiltros()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/agrupaciones/para_filtros');

            if (!$response->successful()) {
                return response()->json(['success' => false, 'message' => 'Error al obtener agrupaciones'], $response->status());
            }

            return response()->json([
                'success' => true,
                'data' => $response->json()
            ]);
        } catch (\Exception $e) {
            Log::error('Error en getAgrupacionesParaFiltros:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    public function cargaMasivaArchivo(Request $request)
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
                return response()->json(['success' => false, 'message' => 'Formato no válido'], 400);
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

            // Obtener catálogos existentes
            $catalogosExistentes = [];
            try {
                $response = Http::withHeaders([
                    'Authorization' => 'Bearer ' . $token,
                    'Accept' => 'application/json'
                ])->timeout(30)->get($this->apiUrl . '/agrupaciones');

                if ($response->successful()) {
                    $data = $response->json();
                    foreach ($data as $catalogo) {
                        $catalogosExistentes[strtolower(trim($catalogo['nombre']))] = [
                            'id' => $catalogo['idAgrupNombre'],
                            'nombre' => $catalogo['nombre']
                        ];
                    }
                }
            } catch (\Exception $e) {
                Log::error('Error al obtener catálogos existentes:', ['error' => $e->getMessage()]);
            }

            $catalogos = [];
            $nuevosCatalogos = [];
            $filasOmitidas = 0;
            $omitidasPorFaltantes = [];

            foreach ($rows as $index => $row) {
                if (empty(array_filter($row))) continue;

                $catalogoNombre = trim($row[0] ?? '');
                $clave = trim($row[1] ?? '');
                $nombre = trim($row[2] ?? '');

                // ✅ FILTRAR: Si el valor parece un encabezado, omitirlo
                if (
                    strtolower($catalogoNombre) === 'nombre_catalogo' ||
                    strtolower($catalogoNombre) === 'catalogo' ||
                    strtolower($catalogoNombre) === 'catálogo'
                ) {
                    continue;
                }

                if (strtolower($clave) === 'clave') {
                    continue;
                }

                if (
                    strtolower($nombre) === 'nombre_agrupacion' ||
                    strtolower($nombre) === 'nombre'
                ) {
                    continue;
                }

                // Validar campos completos
                if (empty($catalogoNombre) || empty($clave) || empty($nombre)) {
                    $filasOmitidas++;
                    $omitidasPorFaltantes[] = [
                        'fila' => $index + 2,
                        'catalogo' => $catalogoNombre ?: '(vacío)',
                        'clave' => $clave ?: '(vacío)',
                        'nombre' => $nombre ?: '(vacío)'
                    ];
                    continue;
                }

                if (empty($catalogoNombre) || empty($clave) || empty($nombre)) {
                    $filasOmitidas++;
                    $omitidasPorFaltantes[] = [
                        'fila' => $index + 2,
                        'catalogo' => $catalogoNombre ?: '(vacío)',
                        'clave' => $clave ?: '(vacío)',
                        'nombre' => $nombre ?: '(vacío)'
                    ];
                    continue;
                }

                $key = strtolower($catalogoNombre);
                $idExistente = $catalogosExistentes[$key]['id'] ?? null;

                if ($idExistente) {
                    if (!isset($catalogos[$idExistente])) {
                        $catalogos[$idExistente] = [
                            'idAgrupNombre' => $idExistente,
                            'nombre' => $catalogoNombre,
                            'elementos' => []
                        ];
                    }
                    $catalogos[$idExistente]['elementos'][] = [
                        'clave' => $clave,
                        'nombre' => $nombre
                    ];
                } else {
                    if (!isset($nuevosCatalogos[$catalogoNombre])) {
                        $nuevosCatalogos[$catalogoNombre] = [
                            'idAgrupNombre' => 0,
                            'nombre' => $catalogoNombre,
                            'elementos' => []
                        ];
                    }
                    $nuevosCatalogos[$catalogoNombre]['elementos'][] = [
                        'clave' => $clave,
                        'nombre' => $nombre
                    ];
                }
            }

            $todosCatalogos = array_merge(array_values($catalogos), array_values($nuevosCatalogos));

            Log::info('=== DEPURACIÓN CARGA MASIVA ===');
            Log::info('Filas procesadas:', ['total' => count($rows)]);
            Log::info('Catálogos existentes encontrados:', $catalogosExistentes);
            Log::info('Catálogos a procesar (existentes):', $catalogos);
            Log::info('Catálogos nuevos a crear:', $nuevosCatalogos);
            Log::info('Total a enviar al frontend:', ['count' => count($todosCatalogos)]);

            if (empty($todosCatalogos)) {
                return response()->json([
                    'success' => false,
                    'message' => 'No hay datos válidos para procesar',
                    'filas_omitidas' => $filasOmitidas,
                    'detalle_omisiones' => $omitidasPorFaltantes
                ], 400);
            }

            return response()->json([
                'success' => true,
                'data' => $todosCatalogos,
                'filas_omitidas' => $filasOmitidas,
                'detalle_omisiones' => $omitidasPorFaltantes
            ]);
        } catch (\Exception $e) {
            Log::error('Error en cargaMasivaArchivo:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error al procesar el archivo: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Guardar datos de carga masiva de agrupaciones
     * POST /api/agrupaciones/carga-masiva-guardar
     */
    public function cargaMasivaAgrupacionesGuardar(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $datos = $request->input('datos', []);

            if (empty($datos)) {
                return response()->json(['success' => false, 'message' => 'No hay datos para procesar'], 400);
            }

            $resultados = [
                'exitosos' => 0,
                'fallidos' => 0,
                'errores' => []
            ];

            foreach ($datos as $catalogo) {
                $idAgrupNombre = (int) $catalogo['idAgrupNombre'];
                $nombreCatalogo = $catalogo['nombre'];
                $elementos = $catalogo['elementos'];

                Log::info('Procesando catálogo:', [
                    'idAgrupNombre' => $idAgrupNombre,
                    'nombre' => $nombreCatalogo,
                    'elementos' => count($elementos)
                ]);

                // Determinar endpoint según si es nuevo o existente
                if ($idAgrupNombre === 0) {
                    // CREAR nuevo catálogo
                    $url = $this->apiUrl . '/agrupaciones';
                    $body = [
                        'nombre' => $nombreCatalogo,
                        'lista' => $elementos
                    ];
                } else {
                    // AGREGAR elementos a catálogo existente
                    $url = $this->apiUrl . '/agrupaciones/agrupacion';
                    $body = [
                        'idAgrupNombre' => $idAgrupNombre,
                        'nombre' => $nombreCatalogo,
                        'lista' => $elementos
                    ];
                }

                try {
                    $response = Http::withHeaders([
                        'Authorization' => 'Bearer ' . $token,
                        'Accept' => 'application/json',
                        'Content-Type' => 'application/json'
                    ])->timeout(60)->post($url, $body);

                    if ($response->successful()) {
                        $resultados['exitosos'] += count($elementos);
                    } else {
                        $resultados['fallidos'] += count($elementos);
                        $errorBody = $response->json();
                        $resultados['errores'][] = [
                            'catalogo' => $nombreCatalogo,
                            'clave' => implode(', ', array_column($elementos, 'clave')),
                            'mensaje' => $errorBody['mensaje'] ?? $errorBody['message'] ?? 'Error al guardar'
                        ];
                    }
                } catch (\Exception $e) {
                    $resultados['fallidos'] += count($elementos);
                    $resultados['errores'][] = [
                        'catalogo' => $nombreCatalogo,
                        'clave' => '',
                        'mensaje' => $e->getMessage()
                    ];
                }
            }

            return response()->json([
                'success' => true,
                'exitosos' => $resultados['exitosos'],
                'fallidos' => $resultados['fallidos'],
                'errores' => $resultados['errores'],
                'message' => "Procesados {$resultados['exitosos']} elementos exitosamente, {$resultados['fallidos']} con errores"
            ]);
        } catch (\Exception $e) {
            Log::error('Error en cargaMasivaAgrupacionesGuardar:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error al procesar los datos: ' . $e->getMessage()], 500);
        }
    }

    public function cargaMasivaTabla(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $datos = $request->input('datos', []);

            if (empty($datos)) {
                return response()->json(['success' => false, 'message' => 'No hay datos para procesar'], 400);
            }

            $resultados = [
                'exitosos' => 0,
                'fallidos' => 0,
                'errores' => []
            ];

            foreach ($datos as $catalogoNombre => $elementos) {
                try {
                    $data = [
                        'nombre' => $catalogoNombre,
                        'lista' => $elementos
                    ];

                    $response = Http::withHeaders([
                        'Authorization' => 'Bearer ' . $token,
                        'Accept' => 'application/json',
                        'Content-Type' => 'application/json'
                    ])->timeout($this->timeout)->post($this->apiUrl . '/agrupaciones', $data);

                    if ($response->successful()) {
                        $resultados['exitosos'] += count($elementos);
                    } else {
                        $resultados['fallidos'] += count($elementos);
                        $errorBody = $response->json();
                        $resultados['errores'][] = [
                            'catalogo' => $catalogoNombre,
                            'mensaje' => $errorBody['mensaje'] ?? 'Error al guardar'
                        ];
                    }
                } catch (\Exception $e) {
                    $resultados['fallidos'] += count($elementos);
                    $resultados['errores'][] = [
                        'catalogo' => $catalogoNombre,
                        'mensaje' => $e->getMessage()
                    ];
                }
            }

            return response()->json([
                'success' => true,
                'exitosos' => $resultados['exitosos'],
                'fallidos' => $resultados['fallidos'],
                'errores' => $resultados['errores'],
                'message' => "Procesados {$resultados['exitosos']} elementos exitosamente, {$resultados['fallidos']} con errores"
            ]);
        } catch (\Exception $e) {
            Log::error('Error en cargaMasivaTabla:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error al procesar los datos'], 500);
        }
    }

    public function descargarPlantilla()
    {
        try {
            $spreadsheet = new \PhpOffice\PhpSpreadsheet\Spreadsheet();
            $sheet = $spreadsheet->getActiveSheet();

            $sheet->setCellValue('A1', 'Catálogo');
            $sheet->setCellValue('B1', 'Clave');
            $sheet->setCellValue('C1', 'Nombre');

            $sheet->getStyle('A1:C1')->getFont()->setBold(true);
            $sheet->getStyle('A1:C1')->getFill()->setFillType(\PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID)->getStartColor()->setARGB('FFE0E0E0');

            foreach (range('A', 'C') as $col) {
                $sheet->getColumnDimension($col)->setAutoSize(true);
            }

            $writer = new \PhpOffice\PhpSpreadsheet\Writer\Xlsx($spreadsheet);
            $filename = 'plantilla_agrupaciones.xlsx';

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

    // ==================== MÉTODOS AUXILIARES PRIVADOS ====================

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

    private function validarEncabezado($header)
    {
        if (empty($header)) return false;

        $header0 = trim(strtolower($header[0] ?? ''));
        $header1 = trim(strtolower($header[1] ?? ''));
        $header2 = trim(strtolower($header[2] ?? ''));

        return (
            ($header0 === 'catálogo' || $header0 === 'catalogo' || $header0 === 'Nombre_Catalogo') &&
            ($header1 === 'clave' || $header0 === 'Clave') &&
            ($header2 === 'nombre_agrupacion' || $header2 === 'nombre' || $header2 === 'Nombre_Agrupacion')
        );
    }

    // ==================== MÉTODOS DE VISTA ====================

    public function index()
    {
        return view('configuracion.agrupaciones.index');
    }

    public function create()
    {
        return view('configuracion.agrupaciones.create');
    }

    public function edit($id)
    {
        return view('configuracion.agrupaciones.edit', ['id' => $id]);
    }
}
