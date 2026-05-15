<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class CatalogoController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    /**
     * Obtener todos los catálogos (fijos y editables)
     */
    public function getCatalogos()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Obtener catálogos fijos
            $fijosResponse = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/catalogos/fijos/');

            // Obtener catálogos editables
            $editablesResponse = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/catalogos/editables/');

            $resultados = [];

            if ($fijosResponse->successful()) {
                $resultados['fijos'] = $fijosResponse->json();
            }

            if ($editablesResponse->successful()) {
                $resultados['editables'] = $editablesResponse->json();
            }

            return response()->json([
                'success' => true,
                'data' => $resultados
            ]);
        } catch (\Exception $e) {
            Log::error('Error al obtener catálogos: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Obtener registros patronales por razón social
     * GET /api/catalogos/registro_patronal
     */
    public function getRegistroPatronal(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $idRazonSocial = $request->query('idRazonSocial');
            if (!$idRazonSocial) {
                return response()->json(['success' => false, 'message' => 'idRazonSocial requerido'], 422);
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout(30)->get($this->apiUrl . '/catalogos/registro_patronal', [
                'idRazonSocial' => (int) $idRazonSocial
            ]);

            if (!$response->successful()) {
                return response()->json(['success' => false, 'message' => 'Error al obtener registros patronales'], $response->status());
            }

            return response()->json([
                'success' => true,
                'data' => $response->json()
            ]);
        } catch (\Exception $e) {
            Log::error('Error en getRegistroPatronal:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    /**
     * Obtener tipos de nómina por razón social
     * GET /api/catalogos/tipo_nomina
     */
    public function getTipoNomina(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $idRazonSocial = $request->query('idRazonSocial');
            if (!$idRazonSocial) {
                return response()->json(['success' => false, 'message' => 'idRazonSocial requerido'], 422);
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout(30)->get($this->apiUrl . '/catalogos/tipo_nomina', [
                'idRazonSocial' => (int) $idRazonSocial
            ]);

            if (!$response->successful()) {
                return response()->json(['success' => false, 'message' => 'Error al obtener tipos de nómina'], $response->status());
            }

            return response()->json([
                'success' => true,
                'data' => $response->json()
            ]);
        } catch (\Exception $e) {
            Log::error('Error en getTipoNomina:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }

    public function getTipoSangre()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/catalogos/fijos/TIPOSANGRE');

            if (!$response->successful()) {
                return response()->json(['success' => false, 'data' => []], $response->status());
            }

            return response()->json([
                'success' => true,
                'data' => $response->json()
            ]);
        } catch (\Exception $e) {
            Log::error('Error en getTipoSangre:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'data' => []], 500);
        }
    }

    /**
     * Obtener niveles de estudio
     * GET /api/catalogos/fijos/ESTUDIO
     */
    public function getEstudio()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/catalogos/fijos/ESTUDIO');

            if (!$response->successful()) {
                return response()->json(['success' => false, 'data' => []], $response->status());
            }

            return response()->json([
                'success' => true,
                'data' => $response->json()
            ]);
        } catch (\Exception $e) {
            Log::error('Error en getEstudio:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'data' => []], 500);
        }
    }

    /**
     * Obtener domicilio por código postal
     * GET /api/catalogos/domicilio/{cp}
     */
    public function getDomicilioByCP($cp)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout(30)->get($this->apiUrl . '/catalogos/domicilio/' . $cp);

            if (!$response->successful()) {
                return response()->json(['success' => false, 'message' => 'Error al obtener domicilio'], $response->status());
            }

            return response()->json([
                'success' => true,
                'data' => $response->json()
            ]);
        } catch (\Exception $e) {
            Log::error('Error en getDomicilioByCP:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
        }
    }
    /**
     * Obtener un catálogo específico (fijo o editable)
     */
    public function getCatalogo($nombre)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $nombre = strtoupper($nombre);

            // Primero intentar como catálogo fijo
            $fijosResponse = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/catalogos/fijos/' . $nombre);

            if ($fijosResponse->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $fijosResponse->json(),
                    'tipo' => 'fijo'
                ]);
            }

            // Si no, intentar como catálogo editable
            $editablesResponse = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/catalogos/editables/' . $nombre);

            if ($editablesResponse->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $editablesResponse->json(),
                    'tipo' => 'editable'
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Catálogo no encontrado'
            ], 404);
        } catch (\Exception $e) {
            Log::error('Error al obtener catálogo: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Obtener catálogos específicos para el perfil
     */
    public function getCatalogosPerfil()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $catalogosNecesarios = [
                'GENERO' => 'fijos',
                'ESTADOCIVIL' => 'fijos',
                'TIPOSANGRE' => 'fijos',
                'ESTUDIO' => 'fijos',
                'RAZONSOCIAL' => 'editables',
                'TIPONOMINA' => 'fijos',
                'TIPOEMPLEADO' => 'fijos',
                'FORMAPAGO' => 'fijos',
                'BANCO' => 'fijos'
            ];

            $resultados = [];

            foreach ($catalogosNecesarios as $catalogo => $tipo) {
                $response = Http::withHeaders([
                    'Authorization' => 'Bearer ' . $token,
                    'Accept' => 'application/json'
                ])->timeout($this->timeout)->get($this->apiUrl . '/catalogos/' . $tipo . 's/' . $catalogo);

                if ($response->successful()) {
                    $resultados[strtolower($catalogo)] = $response->json();
                }
            }

            return response()->json([
                'success' => true,
                'data' => $resultados
            ]);
        } catch (\Exception $e) {
            Log::error('Error al obtener catálogos del perfil: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Dar de baja un elemento de catálogo editable
     * PATCH /catalogos/editables/baja/{nombre}
     */
    public function darBajaCatalogo(Request $request, $nombre)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            // Validar ID
            if (!$request->has('id')) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID del elemento requerido'
                ], 422);
            }

            $data = [
                'id' => (int) $request->id
            ];

            Log::info('Dando de baja elemento de catálogo:', ['nombre' => $nombre, 'data' => $data]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout ?? 30)
                ->patch($this->apiUrl . '/catalogos/editables/baja/' . $nombre, $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Elemento dado de baja correctamente'
                ]);
            }
            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al dar de baja'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en darBajaCatalogo:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener géneros (helper específico)
     */
    public function getGeneros()
    {
        return $this->getCatalogo('GENERO');
    }

    /**
     * Obtener recurrencias (helper específico)
     */
    public function getRecurrencias()
    {
        return $this->getCatalogo('RECURRENCIA');
    }

    /**
     * Obtener roles (helper específico)
     */
    public function getRoles()
    {
        return $this->getCatalogo('ROL');
    }

    /**
     * Obtener token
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
            'message' => 'Sesión no válida'
        ], 401);
    }

    /**
     * Guardar nuevo elemento en catálogo editable
     * POST /catalogos/editables/{nombre}
     */
    public function storeEditable(Request $request, $nombre)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $nombre = strtoupper($nombre);

            $data = [
                'nombre' => $request->nombre,
                'clave' => $request->clave
            ];

            Log::info("Guardando en catálogo {$nombre}:", $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->post($this->apiUrl . '/catalogos/editables/' . $nombre, $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Elemento guardado correctamente',
                    'data' => $response->json()
                ]);
            }

            Log::error("Error al guardar en catálogo {$nombre}:", [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al guardar'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error("Error en storeEditable {$nombre}:", ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * Actualizar elemento en catálogo editable
     * PATCH /catalogos/editables/{nombre}
     */
    public function updateEditable(Request $request, $nombre)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $nombre = strtoupper($nombre);

            // Validar ID
            if (!$request->has('id') || !$request->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID requerido'
                ], 422);
            }

            $data = [
                'id' => (int) $request->id,
                'nombre' => $request->nombre,
                'clave' => $request->clave
            ];

            Log::info("Actualizando en catálogo {$nombre}:", $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->patch($this->apiUrl . '/catalogos/editables/' . $nombre, $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Elemento actualizado correctamente',
                    'data' => $response->json()
                ]);
            }

            $errorData = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorData['mensaje'] ?? 'Error al actualizar'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error("Error en updateEditable {$nombre}:", ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }
    /**
     * Obtener elementos de un catálogo editable
     * GET /catalogos/editables/{nombre}
     */
    public function getEditable($nombre)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $nombre = strtoupper($nombre);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/catalogos/editables/' . $nombre);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener catálogo editable'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getEditable: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }
    /**
     * Eliminar elemento de catálogo editable
     * DELETE /catalogos/editables/{nombre}
     */
    public function deleteEditable(Request $request, $nombre)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $nombre = strtoupper($nombre);

            // Validar ID
            if (!$request->has('id') || !$request->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID requerido'
                ], 422);
            }

            $data = [
                'id' => (int) $request->id
            ];

            Log::info("Eliminando de catálogo {$nombre}:", $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->delete($this->apiUrl . '/catalogos/editables/' . $nombre, $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Elemento eliminado correctamente'
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar elemento: ' . $response->body()
            ], $response->status());
        } catch (\Exception $e) {
            Log::error("Error en deleteEditable {$nombre}:", ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }
}
