<?php

namespace App\Http\Controllers\Cargas;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;
use Illuminate\Support\Facades\Validator;

class RegistrosMasivosController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';

    /**
     * Vista para cargas masivas de pre-registros
     */
    public function index()
    {
        return view('solicitudes.preregistros-masivo');
    }

    /**
     * Carga masiva de pre-registros (creación)
     * POST /usuario/preregistros/masivo
     */
    public function storeMasivo(Request $request)
    {
        try {
            // Aumentar el tiempo máximo de ejecución
            set_time_limit(0);

            // Validar que los campos existan (pero no su formato)
            $validator = Validator::make($request->all(), [
                'numero_empleado' => 'required|string',
                'fecha' => 'required|string',
                'hora' => 'required|string'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Error de validación',
                    'errors' => $validator->errors()
                ], 422);
            }

            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Enviar EXACTAMENTE lo que llegó, sin convertir
            $data = [
                'numero_empleado' => $request->numero_empleado,  // Texto plano
                'fecha' => $request->fecha,                      // Texto plano
                'hora' => $request->hora                         // Texto plano
            ];

            Log::info('Carga masiva de pre-registro (texto plano):', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->post($this->apiUrl . '/usuario/preregistros', $data);

            if ($response->successful()) {
                $responseData = $response->json();

                return response()->json([
                    'success' => true,
                    'message' => 'Pre-registro creado exitosamente',
                    'data' => $responseData
                ]);
            }

            // Manejar errores específicos
            if ($response->status() == 404) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario no encontrado'
                ], 404);
            }

            if ($response->status() == 409) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ya existe un pre-registro para esta fecha y hora'
                ], 409);
            }

            $errorResponse = $response->json();
            return response()->json([
                'success' => false,
                'message' => $errorResponse['message'] ?? 'Error al crear pre-registro masivo'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en storeMasivo:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión con el servidor: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener token JWT de la sesión
     */
    private function getToken()
    {
        $token = Session::get('Token_JWT');
        return $token ? str_replace('Bearer ', '', $token) : null;
    }

    /**
     * Respuesta para no autorizado
     */
    private function unauthorizedResponse()
    {
        return response()->json([
            'success' => false,
            'message' => 'Sesión no válida o expirada'
        ], 401);
    }

    /**
     * Respuesta para error de API
     */
    private function errorResponse($message, $status)
    {
        return response()->json([
            'success' => false,
            'message' => $message
        ], $status);
    }

    /**
     * Respuesta para error del servidor
     */
    private function serverErrorResponse($message)
    {
        Log::error($message);
        return response()->json([
            'success' => false,
            'message' => 'Error de conexión con el servidor'
        ], 500);
    }
}