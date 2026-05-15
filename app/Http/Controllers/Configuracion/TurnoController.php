<?php

namespace App\Http\Controllers\Configuracion;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;
use PhpOffice\PhpSpreadsheet\IOFactory;

class TurnoController extends Controller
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
     * Obtener todos los turnos con paginación
     * GET /turnos
     */
    public function getTurnos(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/turnos');

            if (!$response->successful()) {
                return response()->json(['success' => false, 'message' => 'Error al obtener turnos'], $response->status());
            }

            $data = $response->json();

            // ✅ Enviar TODOS los turnos sin paginación
            return response()->json([
                'success' => true,
                'data' => $data  // Array completo
            ]);
        } catch (\Exception $e) {
            Log::error('Error en getTurnos:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }
    /**
     * Obtener turno por ID
     * GET /turnos/{id}
     */
    public function getTurnoById($id)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/turnos/' . $id);

            if (!$response->successful()) {
                return response()->json(['success' => false, 'message' => 'Turno no encontrado'], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $response->json()
            ]);
        } catch (\Exception $e) {
            Log::error('Error en getTurnoById:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    /**
     * Crear nuevo turno
     * POST /turnos/guardar
     */
    public function storeTurno(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            if (!$request->nombreTurno) {
                return response()->json([
                    'success' => false,
                    'message' => 'El nombre del turno es requerido'
                ], 422);
            }

            $data = [
                'nombre' => $request->nombreTurno,
                'turnoNormal' => [
                    'idHorarioDom' => $request->idHorarioDom ? (int)$request->idHorarioDom : null,
                    'idHorarioLun' => $request->idHorarioLun ? (int)$request->idHorarioLun : null,
                    'idHorarioMar' => $request->idHorarioMar ? (int)$request->idHorarioMar : null,
                    'idHorarioMie' => $request->idHorarioMie ? (int)$request->idHorarioMie : null,
                    'idHorarioJue' => $request->idHorarioJue ? (int)$request->idHorarioJue : null,
                    'idHorarioVie' => $request->idHorarioVie ? (int)$request->idHorarioVie : null,
                    'idHorarioSab' => $request->idHorarioSab ? (int)$request->idHorarioSab : null
                ]
            ];

            Log::info('Creando turno:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout($this->timeout)->post($this->apiUrl . '/turnos/turnonormal', $data);

            if (!$response->successful()) {
                $errorBody = $response->json();
                $mensajeError = $errorBody['mensaje'] ?? 'Error al guardar';
                $detallesError = $errorBody['errores'] ?? [];

                if (!empty($detallesError)) {
                    $mensajeError = implode(' | ', $detallesError);
                }

                return response()->json([
                    'success' => false,
                    'message' => $mensajeError,
                    'details' => $detallesError
                ], $response->status());
            }

            // ✅ AGREGAR ESTO - Respuesta exitosa
            $responseData = $response->json();
            return response()->json([
                'success' => true,
                'message' => 'Turno guardado correctamente',
                'idTurno' => $responseData['idTurno'] ?? null
            ]);
        } catch (\Exception $e) {
            Log::error('Error en storeTurno:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Actualizar turno existente
     * PATCH /turnos/actualizar
     */
    public function updateTurno(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            if (!$request->idTurno) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID de turno requerido'
                ], 422);
            }

            if (!$request->nombreTurno) {
                return response()->json([
                    'success' => false,
                    'message' => 'El nombre del turno es requerido'
                ], 422);
            }

            $data = [
                'idTurno' => (int)$request->idTurno,
                'nombre' => $request->nombreTurno,
                'turnoNormal' => [
                    'idHorarioDom' => $request->idHorarioDom ? (int)$request->idHorarioDom : null,
                    'idHorarioLun' => $request->idHorarioLun ? (int)$request->idHorarioLun : null,
                    'idHorarioMar' => $request->idHorarioMar ? (int)$request->idHorarioMar : null,
                    'idHorarioMie' => $request->idHorarioMie ? (int)$request->idHorarioMie : null,
                    'idHorarioJue' => $request->idHorarioJue ? (int)$request->idHorarioJue : null,
                    'idHorarioVie' => $request->idHorarioVie ? (int)$request->idHorarioVie : null,
                    'idHorarioSab' => $request->idHorarioSab ? (int)$request->idHorarioSab : null
                ]
            ];

            Log::info('Actualizando turno:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/turnos/turnonormal', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Turno actualizado correctamente'
                ]);
            }

            $errorBody = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorBody['mensaje'] ?? 'Error al actualizar el turno',
                'details' => $errorBody
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en updateTurno:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    /**
     * Dar de baja un turno (eliminación lógica)
     * PATCH /turnos/baja
     */
    public function darBajaTurno(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            if (!$request->has('idTurno') || !$request->idTurno) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID de turno requerido'
                ], 422);
            }

            $data = ['idTurno' => (int) $request->idTurno];

            Log::info('Dando de baja turno:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/turnos/baja', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Turno dado de baja correctamente'
                ]);
            }

            $errorBody = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorBody['mensaje'] ?? 'Error al dar de baja el turno',
                'details' => $errorBody
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en darBajaTurno:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    /**
     * Obtener horarios (políticas de horario)
     * GET /horarios
     */
    public function getHorarios()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/horarios');

            if (!$response->successful()) {
                return response()->json(['success' => false, 'message' => 'Error al obtener horarios'], $response->status());
            }

            return response()->json([
                'success' => true,
                'data' => $response->json()
            ]);
        } catch (\Exception $e) {
            Log::error('Error en getHorarios:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    // ==================== MÉTODOS ADICIONALES (CAMBIO MASIVO) ====================

    /**
     * Cambio masivo de turno para empleados
     * PATCH /turnos/cambio_turno
     */
    public function cambioTurno(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $data = [
                'numeroEmpleado' => $request->numeroEmpleado,
                'nombreTurnoNuevo' => $request->nombreTurnoNuevo
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/turnos/cambio_turno', $data);

            if ($response->successful()) {
                $responseData = $response->json();
                return response()->json([
                    'success' => true,
                    'message' => $responseData['resultado'] ?? 'Turno actualizado exitosamente'
                ]);
            }

            $errorBody = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorBody['mensaje'] ?? 'Error al cambiar el turno'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en cambioTurno:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    /**
     * Leer archivo Excel para cambio masivo de turnos
     * POST /turnos/cambio_turno/leer
     */
    public function leerArchivoExcelCambioTurno(Request $request)
    {
        try {
            $request->validate([
                'archivo' => 'required|file|mimes:xlsx,xls,csv|max:5120'
            ]);

            $archivo = $request->file('archivo');
            $spreadsheet = IOFactory::load($archivo->getPathname());
            $worksheet = $spreadsheet->getActiveSheet();
            $rows = $worksheet->toArray();

            array_shift($rows); // Eliminar encabezados

            $datos = [];
            foreach ($rows as $fila) {
                if (empty(array_filter($fila))) continue;
                $datos[] = [
                    'numeroEmpleado' => trim($fila[0] ?? ''),
                    'nombreTurnoNuevo' => trim($fila[1] ?? '')
                ];
            }

            return response()->json([
                'success' => true,
                'data' => $datos,
                'total' => count($datos)
            ]);
        } catch (\Exception $e) {
            Log::error('Error leyendo archivo:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error al procesar el archivo'], 500);
        }
    }

    /**
     * Descargar plantilla para cambio de turno
     * GET /turnos/cambio_turno/plantilla
     */
    public function descargarPlantillaCambioTurno()
    {
        try {
            $spreadsheet = new \PhpOffice\PhpSpreadsheet\Spreadsheet();
            $sheet = $spreadsheet->getActiveSheet();

            $sheet->setCellValue('A1', 'NUMERO EMPLEADO');
            $sheet->setCellValue('B1', 'NOMBRE TURNO NUEVO');

            $sheet->getStyle('A1:B1')->getFont()->setBold(true);
            foreach (range('A', 'B') as $col) {
                $sheet->getColumnDimension($col)->setAutoSize(true);
            }

            $writer = IOFactory::createWriter($spreadsheet, 'Xlsx');
            header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            header('Content-Disposition: attachment; filename="plantilla_cambio_turno.xlsx"');
            $writer->save('php://output');
            exit;
        } catch (\Exception $e) {
            Log::error('Error generando plantilla:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error al generar la plantilla'], 500);
        }
    }
}
