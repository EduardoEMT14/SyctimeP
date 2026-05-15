<?php

namespace App\Http\Controllers\Solicitudes;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class PermisoController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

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

    public function porAutorizar()
    {
        try {
            $token = Session::get('Token_JWT');
            Log::info('porAutorizar - Token de sesión:', ['token' => $token ? substr($token, 0, 30) . '...' : 'NO HAY TOKEN']);

            if (!$token) {
                return response()->json(['success' => false, 'message' => 'No autorizado'], 401);
            }

            $token = str_replace('Bearer ', '', $token);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/solicitudes/permisos/por_autorizar');

            Log::info('porAutorizar - Respuesta API:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return response()->json(['success' => false, 'message' => 'Error al obtener solicitudes'], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en porAutorizar:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    public function disponibles()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/solicitudes/permisos/disponibles');

            if ($response->successful()) {
                return response()->json($response->json());
            }

            Log::error('Error en disponibles:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener permisos disponibles'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en disponibles:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    public function lasMias()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/solicitudes/permisos/las_mias');

            if ($response->successful()) {
                return response()->json($response->json());
            }

            Log::error('Error en lasMias:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener mis solicitudes'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en lasMias:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    public function estados()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/solicitudes/permisos/estados');

            if ($response->successful()) {
                return response()->json($response->json());
            }

            Log::error('Error en estados:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener estados'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en estados:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    public function store(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->post($this->apiUrl . '/solicitudes/permisos', $request->all());

            if ($response->successful()) {
                return response()->json($response->json());
            }

            Log::error('Error en store:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al crear solicitud'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en store:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    public function update(Request $request)
    {
        try {
            Log::info('update - Datos recibidos:', $request->all());

            $token = $this->getToken();
            if (!$token) {
                Log::error('update - No hay token');
                return response()->json(['success' => false, 'message' => 'No autorizado'], 401);
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/solicitudes/permisos', $request->all());

            Log::info('update - Respuesta API:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar solicitud',
                'details' => $response->body()
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en update:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    /**
     * Obtener una solicitud de permiso por ID
     * GET /solicitudes/permisos/{id}
     */
    public function show($id)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->get($this->apiUrl . '/solicitudes/permisos/' . $id);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Solicitud no encontrada'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en show:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * CARGA MASIVA DE PERMISOS
     * POST /solicitudes/permisos/masivo
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function cargaMasiva(Request $request)
    {
        try {
            Log::info('cargaMasiva - Datos recibidos:', $request->all());

            $token = $this->getToken();
            if (!$token) {
                Log::error('cargaMasiva - No hay token');
                return response()->json(['success' => false, 'message' => 'No autorizado'], 401);
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->post($this->apiUrl . '/solicitudes/permisos/masivo', $request->all());

            Log::info('cargaMasiva - Respuesta API:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json(),
                    'message' => 'Permiso(s) creado(s) correctamente'
                ]);
            }

            // Manejar errores específicos del backend
            $errorData = $response->json();
            $mensaje = $errorData['mensaje'] ?? 'Error al procesar la carga masiva';

            return response()->json([
                'success' => false,
                'message' => $mensaje,
                'errors' => $errorData['errores'] ?? null
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en cargaMasiva:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * BORRADO MASIVO DE PERMISOS
     * PATCH /solicitudes/permisos/masivo/baja
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function borradoMasivo(Request $request)
    {
        try {
            Log::info('borradoMasivo - Datos recibidos:', $request->all());

            $token = $this->getToken();
            if (!$token) {
                Log::error('borradoMasivo - No hay token');
                return response()->json(['success' => false, 'message' => 'No autorizado'], 401);
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/solicitudes/permisos/masivo/baja', $request->all());

            Log::info('borradoMasivo - Respuesta API:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json(),
                    'message' => 'Permiso(s) eliminado(s) correctamente'
                ]);
            }

            // Manejar errores específicos del backend
            $errorData = $response->json();
            $mensaje = $errorData['mensaje'] ?? 'Error al procesar el borrado masivo';

            return response()->json([
                'success' => false,
                'message' => $mensaje,
                'errors' => $errorData['errores'] ?? null
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en borradoMasivo:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * LEER ARCHIVO EXCEL PARA CARGA MASIVA
     * POST /solicitudes/permisos/masivo/leer-excel
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function leerExcelCargaMasiva(Request $request)
    {
        try {
            Log::info('leerExcelCargaMasiva - Archivo recibido');

            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'No autorizado'], 401);
            }

            $archivo = $request->file('archivo');
            if (!$archivo) {
                return response()->json(['success' => false, 'message' => 'No se recibió ningún archivo'], 400);
            }

            // Leer el archivo Excel usando PhpSpreadsheet
            $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load($archivo->getPathname());
            $worksheet = $spreadsheet->getActiveSheet();
            $rows = $worksheet->toArray();

            // Omitir primera fila (encabezados)
            $datos = [];
            for ($i = 1; $i < count($rows); $i++) {
                $row = $rows[$i];

                // Validar que la fila tenga datos
                if (empty($row[0]) && empty($row[1]) && empty($row[2])) {
                    continue;
                }

                $datos[] = [
                    'numeroEmpleado' => trim($row[0] ?? ''),
                    'clavePermiso' => trim($row[1] ?? ''),
                    'fechaDesde' => trim($row[2] ?? ''),
                    'fechaHasta' => trim($row[3] ?? '')
                ];
            }

            Log::info('leerExcelCargaMasiva - Datos procesados:', ['cantidad' => count($datos)]);

            return response()->json([
                'success' => true,
                'data' => $datos,
                'total' => count($datos)
            ]);
        } catch (\Exception $e) {
            Log::error('Error en leerExcelCargaMasiva:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error al leer el archivo: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * LEER ARCHIVO EXCEL PARA BORRADO MASIVO
     * POST /solicitudes/permisos/masivo/leer-borrado
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function leerExcelBorradoMasivo(Request $request)
    {
        try {
            Log::info('leerExcelBorradoMasivo - Archivo recibido');

            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'No autorizado'], 401);
            }

            $archivo = $request->file('archivo');
            if (!$archivo) {
                return response()->json(['success' => false, 'message' => 'No se recibió ningún archivo'], 400);
            }

            // Leer el archivo Excel usando PhpSpreadsheet
            $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load($archivo->getPathname());
            $worksheet = $spreadsheet->getActiveSheet();
            $rows = $worksheet->toArray();

            // Omitir primera fila (encabezados)
            $datos = [];
            for ($i = 1; $i < count($rows); $i++) {
                $row = $rows[$i];

                // Validar que la fila tenga datos
                if (empty($row[0]) && empty($row[1]) && empty($row[2])) {
                    continue;
                }

                $datos[] = [
                    'numeroEmpleado' => trim($row[0] ?? ''),
                    'clavePermiso' => trim($row[1] ?? ''),
                    'fechaDesde' => trim($row[2] ?? ''),
                    'fechaHasta' => trim($row[3] ?? ''),
                    'comentarios' => trim($row[4] ?? 'Borrado masivo')
                ];
            }

            Log::info('leerExcelBorradoMasivo - Datos procesados:', ['cantidad' => count($datos)]);

            return response()->json([
                'success' => true,
                'data' => $datos,
                'total' => count($datos)
            ]);
        } catch (\Exception $e) {
            Log::error('Error en leerExcelBorradoMasivo:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error al leer el archivo: ' . $e->getMessage()
            ], 500);
        }
    }
}
