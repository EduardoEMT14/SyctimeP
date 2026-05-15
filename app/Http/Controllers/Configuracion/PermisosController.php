<?php

namespace App\Http\Controllers\Configuracion;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class PermisosController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    public function getPermisos()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/permisos');

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json()
                ]);
            }

            return $this->errorResponse('Error al obtener permisos', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getPermisos:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener permisos');
        }
    }

    public function storePermiso(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $data = [
                'nombre' => $request->nombre,
                'esParaTodosLosUsuarios' => (bool) $request->esParaTodosLosUsuarios,
                'diasOtorgados' => (int) $request->diasOtorgados,
                'requiereAutorizacion' => (bool) $request->requiereAutorizacion,
                'preNomina' => (bool) $request->preNomina,
                'claveConcepto' => $request->preNomina ? $request->claveConcepto : null
            ];

            if ($request->has('esRecurrente') && $request->esRecurrente) {
                $data['esRecurrente'] = [
                    'recurrencia' => (int) $request->recurrencia,
                    'cuantosDiasAumentaEnLaSiguienteRecurencia' => (int) $request->diasAumenta,
                    'cuantasRecurrenciaDebeSaltar' => (int) $request->recurrenciasSaltar,
                    'cuantosDiasMaximosPermitidos' => (int) $request->diasMaximos,
                    'esAcumulabreParaUsuario' => (bool) $request->acumulable
                ];
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->post($this->apiUrl . '/permisos', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Permiso guardado correctamente',
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al guardar'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en storePermiso:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    public function updatePermiso(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            if (!$request->has('idPermiso') || !$request->idPermiso) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID de permiso requerido'
                ], 422);
            }

            $data = [
                'idPermiso' => (int) $request->idPermiso,
                'nombre' => $request->nombre,
                'diasOtorgados' => (int) $request->diasOtorgados,
                'requiereAutorizacion' => (bool) $request->requiereAutorizacion,
                'esParaTodosLosUsuarios' => (bool) $request->esParaTodosLosUsuarios,
                'preNomina' => (bool) $request->preNomina,
                'claveConcepto' => $request->preNomina ? $request->claveConcepto : null
            ];

            if ($request->has('esRecurrente') && $request->esRecurrente) {
                $data['esRecurrente'] = [
                    'recurrencia' => (int) $request->recurrencia,
                    'cuantosDiasAumentaEnLaSiguienteRecurencia' => (int) $request->diasAumenta,
                    'cuantasRecurrenciaDebeSaltar' => (int) $request->recurrenciasSaltar,
                    'cuantosDiasMaximosPermitidos' => (int) $request->diasMaximos,
                    'esAcumulabreParaUsuario' => (bool) $request->acumulable
                ];
            } else {
                $data['esRecurrente'] = null;
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/permisos', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Permiso actualizado correctamente',
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en updatePermiso:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    public function agregarRelaciones(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $data = ['idPermiso' => (int) $request->idPermiso];

            if ($request->has('usuarios') && !empty($request->usuarios)) {
                $data['usuarios'] = $request->usuarios;
            }
            if ($request->has('agrupaciones') && !empty($request->agrupaciones)) {
                $data['agrupaciones'] = $request->agrupaciones;
            }
            if ($request->has('genero') && $request->genero) {
                $data['genero'] = (int) $request->genero;
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout($this->timeout)->post($this->apiUrl . '/permisos/relacion', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Relaciones agregadas correctamente',
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al agregar relacion'
            ], $response->status());
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    public function eliminarRelaciones(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $data = ['idPermiso' => (int) $request->idPermiso];

            if ($request->has('usuarios') && !empty($request->usuarios)) {
                $data['usuarios'] = $request->usuarios;
            }
            if ($request->has('agrupaciones') && !empty($request->agrupaciones)) {
                $data['agrupaciones'] = $request->agrupaciones;
            }
            if ($request->has('genero') && $request->genero) {
                $data['genero'] = (int) $request->genero;
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout($this->timeout)->patch($this->apiUrl . '/permisos/relacion', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Relaciones eliminadas correctamente'
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar relaciones'
            ], $response->status());
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    public function darBajaPermiso(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $data = ['idPermiso' => (int) $request->idPermiso];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->patch($this->apiUrl . '/permisos/baja', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Permiso desactivado correctamente'
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al desactivar'
            ], $response->status());
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    public function cambiarEstatus(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $data = [
                'idPermiso' => (int) $request->idPermiso,
                'estatus' => (bool) $request->estatus
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->patch($this->apiUrl . '/permisos', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => $request->estatus ? 'Permiso activado correctamente' : 'Permiso desactivado correctamente'
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al cambiar estatus'
            ], $response->status());
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    public function getPermisoById($id)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/permisos/' . $id);

            if ($response->successful()) {
                $data = $response->json();

                // Asegurar arrays
                if (!isset($data['agrupaciones']) || $data['agrupaciones'] === null) {
                    $data['agrupaciones'] = [];
                }
                if (!isset($data['usuarios']) || $data['usuarios'] === null) {
                    $data['usuarios'] = [];
                }

                return response()->json([
                    'success' => true,
                    'data' => $data
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Permiso no encontrado'
            ], 404);
        } catch (\Exception $e) {
            return $this->serverErrorResponse('Error al obtener permiso');
        }
    }

    private function getToken()
    {
        $token = Session::get('Token_JWT');
        return $token ? str_replace('Bearer ', '', $token) : null;
    }

    private function unauthorizedResponse()
    {
        return response()->json([
            'success' => false,
            'message' => 'Sesión no válida o expirada'
        ], 401);
    }

    private function errorResponse($message, $status)
    {
        return response()->json([
            'success' => false,
            'message' => $message
        ], $status);
    }

    private function serverErrorResponse($message)
    {
        Log::error($message);
        return response()->json([
            'success' => false,
            'message' => 'Error de conexión con el servidor'
        ], 500);
    }
}