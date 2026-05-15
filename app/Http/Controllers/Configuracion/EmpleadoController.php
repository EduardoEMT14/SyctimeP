<?php

namespace App\Http\Controllers\Configuracion;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;
use Illuminate\Support\Facades\Validator;

class EmpleadoController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    /**
     * Obtener token de sesión
     */
    private function getToken()
    {
        $token = Session::get('Token_JWT');
        return $token ? str_replace('Bearer ', '', $token) : null;
    }

    /**
     * Respuesta no autorizada
     */
    private function unauthorizedResponse()
    {
        return response()->json([
            'success' => false,
            'message' => 'Sesión no válida',
            'code' => 'UNAUTHORIZED'
        ], 401);
    }

    /**
     * Extraer mensaje de error de la respuesta de la API Java
     */
    private function extraerMensajeError($response)
    {
        $body = $response->json();

        // Buscar mensaje en diferentes formatos
        if (isset($body['mensaje'])) {
            return $body['mensaje'];
        }

        if (isset($body['message'])) {
            return $body['message'];
        }

        if (isset($body['error'])) {
            return $body['error'];
        }

        if (isset($body['errores']) && is_array($body['errores']) && !empty($body['errores'])) {
            return implode(' | ', $body['errores']);
        }

        return 'Error desconocido al procesar la solicitud';
    }

    // ==================== CRUD DE EMPLEADOS ====================

    /**
     * Obtener todos los empleados
     * GET /api/configuracion/empleado
     */
    public function index()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/usuario');

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => $this->extraerMensajeError($response),
                'code' => 'API_ERROR'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en index:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión con el servidor',
                'code' => 'CONNECTION_ERROR',
                'debug' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Obtener usuario por ID
     * GET /api/configuracion/empleado/{id}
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
            ])->timeout($this->timeout)->get($this->apiUrl . '/usuario/' . $id);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json()
                ]);
            }

            if ($response->status() === 404) {
                return response()->json([
                    'success' => false,
                    'message' => 'Empleado no encontrado',
                    'code' => 'NOT_FOUND'
                ], 404);
            }

            return response()->json([
                'success' => false,
                'message' => $this->extraerMensajeError($response),
                'code' => 'API_ERROR'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en show:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión con el servidor',
                'code' => 'CONNECTION_ERROR'
            ], 500);
        }
    }

    /**
     * Crear nuevo usuario básico (primer paso)
     * POST /api/configuracion/empleado/basico
     */
    public function storeUsuarioBasico(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $validator = Validator::make($request->all(), [
                'usuario' => 'required|string|max:50',
                'rol' => 'required|integer|in:1,2,3'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Datos inválidos',
                    'errors' => $validator->errors(),
                    'code' => 'VALIDATION_ERROR'
                ], 422);
            }

            $data = [
                'usuario' => $request->usuario,
                'rol' => (int) $request->rol
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->post($this->apiUrl . '/usuario', $data);

            if ($response->successful()) {
                $usuarioData = $response->json();
                return response()->json([
                    'success' => true,
                    'message' => 'Usuario creado correctamente',
                    'data' => $usuarioData,
                    'idPersona' => $usuarioData['idPersona'] ?? null
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => $this->extraerMensajeError($response),
                'code' => 'API_ERROR'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en storeUsuarioBasico:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión con el servidor',
                'code' => 'CONNECTION_ERROR'
            ], 500);
        }
    }

    /**
     * Guardar empleado completo
     * POST /api/configuracion/empleado/completo
     */
    public function storeEmpleadoCompleto(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $validator = Validator::make($request->all(), [
                'usuario' => 'required|string|max:50',
                'datosPersonales.nombre' => 'required|string',
                'datosPersonales.apellidoPaterno' => 'required|string'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Datos inválidos',
                    'errors' => $validator->errors(),
                    'code' => 'VALIDATION_ERROR'
                ], 422);
            }

            Log::info('Guardando empleado completo', ['usuario' => $request->usuario]);

            // Verificar si el usuario ya existe
            $checkResponse = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/usuario');

            $usuariosExistentes = $checkResponse->successful() ? $checkResponse->json() : [];
            $usuarioExistente = null;

            if (is_array($usuariosExistentes)) {
                foreach ($usuariosExistentes as $user) {
                    if ($user['usuario'] === $request->usuario) {
                        $usuarioExistente = $user;
                        break;
                    }
                }
            }

            $idPersona = null;

            if ($usuarioExistente) {
                $idPersona = $usuarioExistente['idPersona'];
                Log::info('Usuario ya existe, usando ID', ['idPersona' => $idPersona]);
            } else {
                $usuarioData = [
                    'usuario' => $request->usuario,
                    'rol' => (int) ($request->rol ?? 3)
                ];

                $createResponse = Http::withHeaders([
                    'Authorization' => 'Bearer ' . $token,
                    'Content-Type' => 'application/json',
                    'Accept' => 'application/json'
                ])->timeout($this->timeout)->post($this->apiUrl . '/usuario', $usuarioData);

                if (!$createResponse->successful()) {
                    return response()->json([
                        'success' => false,
                        'message' => $this->extraerMensajeError($createResponse),
                        'code' => 'API_ERROR'
                    ], $createResponse->status());
                }

                $usuarioCreado = $createResponse->json();
                $idPersona = $usuarioCreado['idPersona'];
                Log::info('Usuario creado', ['idPersona' => $idPersona]);
            }

            // Actualizar con datos completos
            $updateData = [
                'idPersona' => $idPersona,
                'usuario' => $request->usuario,
                'rol' => (string) ($request->rol ?? 'EMPLEADO'),
                'estatus' => true
            ];

            if ($request->has('datosPersonales')) {
                $updateData['datosPersonales'] = $request->datosPersonales;
            }
            if ($request->has('datosEmpleado')) {
                $updateData['datosEmpleado'] = $request->datosEmpleado;
            }
            if ($request->has('datosLaborales')) {
                $updateData['datosLaborales'] = $request->datosLaborales;
            }

            $updateResponse = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/usuario', $updateData);

            if ($updateResponse->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Empleado guardado correctamente',
                    'data' => $updateResponse->json(),
                    'idPersona' => $idPersona
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => $this->extraerMensajeError($updateResponse),
                'code' => 'API_ERROR',
                'idPersona' => $idPersona
            ], $updateResponse->status());
        } catch (\Exception $e) {
            Log::error('Error en storeEmpleadoCompleto:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión con el servidor',
                'code' => 'CONNECTION_ERROR'
            ], 500);
        }
    }

    /**
     * Actualizar usuario existente
     * PATCH /api/configuracion/empleado
     */
    public function updateUsuarioCompleto(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $validator = Validator::make($request->all(), [
                'idPersona' => 'required|integer'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID de persona requerido',
                    'errors' => $validator->errors(),
                    'code' => 'VALIDATION_ERROR'
                ], 422);
            }

            $data = ['idPersona' => (int) $request->idPersona];

            if ($request->has('usuario')) $data['usuario'] = $request->usuario;
            if ($request->has('rol')) $data['rol'] = $request->rol;
            if ($request->has('estatus')) $data['estatus'] = $request->estatus;
            if ($request->has('datosPersonales')) $data['datosPersonales'] = $request->datosPersonales;
            if ($request->has('datosLaborales')) $data['datosLaborales'] = $request->datosLaborales;
            if ($request->has('datosEmpleado')) $data['datosEmpleado'] = $request->datosEmpleado;

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/usuario', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Empleado actualizado correctamente',
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => $this->extraerMensajeError($response),
                'code' => 'API_ERROR'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en updateUsuarioCompleto:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión con el servidor',
                'code' => 'CONNECTION_ERROR'
            ], 500);
        }
    }

    // ==================== CAMPOS Y CATÁLOGOS ====================

    /**
     * Obtener catálogos de campos
     * GET /api/configuracion/empleado/campos
     */
    public function getCamposCatalogos()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/usuario/campos');

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => $this->extraerMensajeError($response),
                'code' => 'API_ERROR'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getCamposCatalogos:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión con el servidor',
                'code' => 'CONNECTION_ERROR'
            ], 500);
        }
    }

    /**
     * Obtener campos por catálogo
     * GET /api/configuracion/empleado/campos/{nombre}
     */
    public function getCamposByCatalogo($nombre)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/usuario/campos/' . $nombre);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => $this->extraerMensajeError($response),
                'code' => 'API_ERROR'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getCamposByCatalogo:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión con el servidor',
                'code' => 'CONNECTION_ERROR'
            ], 500);
        }
    }

    /**
     * Actualizar configuración de un campo
     * PATCH /api/configuracion/empleado/campos
     */
    public function updateCampo(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $validator = Validator::make($request->all(), [
                'idCampo' => 'required|integer'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID de campo requerido',
                    'errors' => $validator->errors(),
                    'code' => 'VALIDATION_ERROR'
                ], 422);
            }

            $data = ['idCampo' => (int) $request->idCampo];
            if ($request->has('campo')) $data['campo'] = $request->campo;
            if ($request->has('obligatorio')) $data['obligatorio'] = $request->obligatorio;
            if ($request->has('editableUsuario')) $data['editableUsuario'] = $request->editableUsuario;
            if ($request->has('mostrarUsuario')) $data['mostrarUsuario'] = $request->mostrarUsuario;

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/usuario/campos', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Campo actualizado correctamente',
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => $this->extraerMensajeError($response),
                'code' => 'API_ERROR'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en updateCampo:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión con el servidor',
                'code' => 'CONNECTION_ERROR'
            ], 500);
        }
    }

    // ==================== CARGA MASIVA ====================

    /**
     * Formatear fecha a YYYY-MM-DD
     */
    private function formatearFecha($fecha)
    {
        if (empty($fecha)) return '';

        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $fecha)) return $fecha;
        if (preg_match('/^\d{2}\/\d{2}\/\d{4}$/', $fecha)) {
            $partes = explode('/', $fecha);
            return $partes[2] . '-' . $partes[1] . '-' . $partes[0];
        }
        if (is_numeric($fecha)) {
            $unix = ($fecha - 25569) * 86400;
            return date('Y-m-d', $unix);
        }

        return $fecha;
    }

    /**
     * Carga masiva de empleados desde archivo Excel
     * POST /api/configuracion/empleado/carga-masiva/leer
     */
    public function cargaMasivaArchivo(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json([
                    'success' => false,
                    'message' => 'Sesión no válida',
                    'code' => 'UNAUTHORIZED'
                ], 401);
            }

            if (!$request->hasFile('archivo')) {
                return response()->json([
                    'success' => false,
                    'message' => 'No se recibió ningún archivo',
                    'code' => 'NO_FILE'
                ], 400);
            }

            $file = $request->file('archivo');
            $extension = strtolower($file->getClientOriginalExtension());

            if (!in_array($extension, ['xlsx', 'xls'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Formato de archivo no válido. Use .xlsx o .xls',
                    'code' => 'INVALID_FORMAT'
                ], 400);
            }

            if ($file->getSize() > 5 * 1024 * 1024) {
                return response()->json([
                    'success' => false,
                    'message' => 'El archivo no puede ser mayor a 5MB',
                    'code' => 'FILE_TOO_LARGE'
                ], 400);
            }

            $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load($file->getPathname());
            $worksheet = $spreadsheet->getActiveSheet();
            $rows = $worksheet->toArray();

            array_shift($rows); // Quitar encabezado

            $datos = [];
            $errores = [];
            $filaActual = 2;

            foreach ($rows as $row) {
                // Asegurar 24 columnas
                while (count($row) < 24) {
                    $row[] = '';
                }

                $nombre = trim($row[0] ?? '');
                $apellidoPaterno = trim($row[1] ?? '');

                // Validar campos requeridos
                if (empty($nombre) || empty($apellidoPaterno)) {
                    $errores[] = [
                        'fila' => $filaActual,
                        'error' => 'Nombre y apellido paterno son requeridos'
                    ];
                    $filaActual++;
                    continue;
                }

                $datos[] = [
                    'nombre' => $nombre,
                    'apellidoPaterno' => $apellidoPaterno,
                    'apellidoMaterno' => trim($row[2] ?? ''),
                    'fechaNacimiento' => $this->formatearFecha(trim($row[3] ?? '')),
                    'curp' => trim($row[4] ?? ''),
                    'rfc' => trim($row[5] ?? ''),
                    'nss' => trim($row[6] ?? ''),
                    'correoPersonal' => trim($row[7] ?? ''),
                    'telefono' => trim($row[8] ?? ''),
                    'genero' => trim($row[9] ?? ''),
                    'estadoCivil' => trim($row[10] ?? ''),
                    'razonSocial' => trim($row[11] ?? ''),
                    'registroPatronal' => trim($row[12] ?? ''),
                    'puesto' => trim($row[13] ?? ''),
                    'turno' => trim($row[14] ?? ''),
                    'tipoNomina' => trim($row[15] ?? ''),
                    'tipoEmpleado' => trim($row[16] ?? ''),
                    'vacaciones' => trim($row[17] ?? ''),
                    'salarioDiario' => floatval($row[18] ?? 0),
                    'fechaIngreso' => $this->formatearFecha(trim($row[19] ?? '')),
                    'formaPago' => trim($row[20] ?? ''),
                    'banco' => trim($row[21] ?? ''),
                    'cuentaClabe' => trim($row[22] ?? ''),
                    'numeroTarjeta' => trim($row[23] ?? '')
                ];

                $filaActual++;
            }

            if (empty($datos)) {
                return response()->json([
                    'success' => false,
                    'message' => 'No hay datos válidos en el archivo',
                    'errores' => $errores,
                    'code' => 'NO_VALID_DATA'
                ], 400);
            }

            return response()->json([
                'success' => true,
                'data' => $datos,
                'errores' => $errores,
                'total_validos' => count($datos),
                'total_errores' => count($errores),
                'message' => "Se procesaron " . count($datos) . " registros válidos"
            ]);
        } catch (\Exception $e) {
            Log::error('Error en cargaMasivaArchivo:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error al procesar el archivo: ' . $e->getMessage(),
                'code' => 'PROCESSING_ERROR'
            ], 500);
        }
    }
}
