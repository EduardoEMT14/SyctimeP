<?php

namespace App\Http\Controllers\Configuracion;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class ReconocimientoFacialController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/geolocalizacion';
    private $timeout = 60;

    private function getToken()
    {
        $token = Session::get('Token_JWT');
        return $token ? str_replace('Bearer ', '', $token) : null;
    }

    private function makeRequest($method, $endpoint, $data = null, $queryParams = [])
    {
        $token = $this->getToken();
        if (!$token) {
            return null;
        }

        $client = Http::withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
            'Content-Type' => 'application/json'
        ])->timeout($this->timeout);

        try {
            switch (strtoupper($method)) {
                case 'GET':
                    return $client->get($this->apiUrl . $endpoint, $queryParams);
                case 'POST':
                    return $client->post($this->apiUrl . $endpoint, $data);
                case 'DELETE':
                    return $client->delete($this->apiUrl . $endpoint, $data);
                default:
                    return null;
            }
        } catch (\Exception $e) {
            Log::error('Error en makeRequest:', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function registrarRostro(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $datosEnvio = $request->all();

            $response = $this->makeRequest('POST', '/reconocimiento_facial/registro', $datosEnvio);

            if (!$response) {
                return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
            }

            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            Log::error('Error en registrarRostro:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error en el servidor'], 500);
        }
    }

    public function verificarRostro(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $datosEnvio = $request->all();

            $response = $this->makeRequest('POST', '/reconocimiento_facial/verificar', $datosEnvio);

            if (!$response) {
                return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
            }

            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            Log::error('Error en verificarRostro:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error en el servidor'], 500);
        }
    }

    public function getUsuarioFacial($id)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $response = $this->makeRequest('GET', "/reconocimiento_facial/usuario/{$id}");

            if (!$response) {
                return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
            }

            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getUsuarioFacial:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error en el servidor'], 500);
        }
    }

    /**
     * Buscar usuarios con reconocimiento facial
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     * 
     * @queryParam page int Número de página (default: 0)
     * @queryParam tipo string Tipo de búsqueda: REGISTRADOS, NO_REGISTRADOS, TODOS (default: REGISTRADOS)
     */
    public function buscarUsuariosFacial(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            // Obtener parámetros de la request
            $page = $request->input('page', 0);
            $tipo = $request->input('tipo', 'REGISTRADOS');

            // Validar el parámetro tipo
            $tiposPermitidos = ['REGISTRADOS', 'NO_REGISTRADOS', 'TODOS'];
            if (!in_array($tipo, $tiposPermitidos)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Tipo no válido. Los valores permitidos son: ' . implode(', ', $tiposPermitidos)
                ], 400);
            }

            // Construir parámetros de consulta
            $queryParams = [
                'page' => (int)$page,
                'tipo' => $tipo
            ];

            // Realizar la petición a la API externa
            $response = $this->makeRequest('GET', '/reconocimiento_facial/buscar', null, $queryParams);

            if (!$response) {
                return response()->json(['success' => false, 'message' => 'Error de conexión con el servidor de reconocimiento facial'], 500);
            }

            // Obtener los datos de la respuesta
            $responseData = $response->json();

            // Verificar si la respuesta tiene el formato esperado
            if ($response->successful()) {
                // Agregar campo success para consistencia en la respuesta
                $responseData['success'] = true;
                return response()->json($responseData, $response->status());
            } else {
                return response()->json([
                    'success' => false,
                    'message' => $responseData['message'] ?? 'Error al buscar usuarios',
                    'error' => $responseData
                ], $response->status());
            }
        } catch (\Exception $e) {
            Log::error('Error en buscarUsuariosFacial:', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return response()->json([
                'success' => false,
                'message' => 'Error en el servidor al buscar usuarios faciales'
            ], 500);
        }
    }

    public function eliminarRostro($id)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
            }

            $response = $this->makeRequest('DELETE', "/reconocimiento_facial/usuario/{$id}");

            if (!$response) {
                return response()->json(['success' => false, 'message' => 'Error de conexión'], 500);
            }

            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            Log::error('Error en eliminarRostro:', ['error' => $e->getMessage()]);
            return response()->json(['success' => false, 'message' => 'Error en el servidor'], 500);
        }
    }
}