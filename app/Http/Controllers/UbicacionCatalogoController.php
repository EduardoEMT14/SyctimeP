<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class UbicacionCatalogoController extends Controller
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
            'message' => 'Sesión no válida'
        ], 401);
    }

    /**
     * GET /api/ubicacion/paises
     * Obtener lista de todos los países
     */
    public function getPaises()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/catalogos/pais');

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener países'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getPaises: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * GET /api/ubicacion/estados/{idPais}
     * Obtener lista de estados por país
     */
    public function getEstados($idPais)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/catalogos/estado/' . $idPais);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener estados'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getEstados: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * GET /api/ubicacion/ciudades/{idPais}/{idEstado}
     * Obtener lista de ciudades por país y estado
     */
    public function getCiudades($idPais, $idEstado)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/catalogos/ciudad/' . $idPais . '/' . $idEstado);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener ciudades'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getCiudades: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * GET /api/ubicacion/colonias/{idPais}/{idEstado}/{idCiudad}
     * Obtener lista de colonias por país, estado y ciudad
     */
    public function getColonias($idPais, $idEstado, $idCiudad)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/catalogos/colonia/' . $idPais . '/' . $idEstado . '/' . $idCiudad);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener colonias'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getColonias: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * GET /api/ubicacion/buscar-cp/{cp}
     * Buscar domicilio por código postal
     */
    public function buscarPorCP($cp)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/catalogos/domicilio/' . $cp);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Código postal no encontrado'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en buscarPorCP: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }

    /**
     * GET /api/ubicacion/todos
     * Obtener todos los catálogos de ubicación en una sola llamada
     * (Útil para precargar datos al cargar el formulario)
     */
    public function getTodosCatalogos()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Obtener países
            $paisesResponse = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/catalogos/pais');

            $paises = $paisesResponse->successful() ? $paisesResponse->json() : [];

            // Para México (idPais = "MX"), obtener estados (opcional)
            $estados = [];
            if ($paisesResponse->successful()) {
                $mx = collect($paises)->firstWhere('idPais', 'MX');
                if ($mx) {
                    $estadosResponse = Http::withHeaders([
                        'Authorization' => 'Bearer ' . $token,
                        'Accept' => 'application/json'
                    ])->timeout($this->timeout)->get($this->apiUrl . '/catalogos/estado/MX');

                    if ($estadosResponse->successful()) {
                        $estados = $estadosResponse->json();
                    }
                }
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'paises' => $paises,
                    'estados' => $estados,
                    'mensaje' => 'Catálogos precargados'
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Error en getTodosCatalogos: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
            ], 500);
        }
    }
}