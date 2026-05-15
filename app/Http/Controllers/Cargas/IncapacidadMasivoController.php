<?php

namespace App\Http\Controllers\Cargas;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;
use Illuminate\Support\Facades\Validator;
use PhpOffice\PhpSpreadsheet\IOFactory;

class IncapacidadMasivoController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';

    /**
     * Vista para cargas masivas de incapacidades
     */
    public function index()
    {
        return view('solicitudes.incapacidades-masivo');
    }

    /**
     * Carga masiva de incapacidades (creación)
     * POST /incapacidades/masivo
     */
    public function storeMasivo(Request $request)
    {
        try {
            // Aumentar el tiempo máximo de ejecución para PHP
            set_time_limit(0);

            // Si quieres mantener el timeout pero muy alto, descomenta la línea siguiente
            // ini_set('max_execution_time', 0);

            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Preparar datos para la API
            $data = [
                'folio' => $request->folio ?? '',
                'numEmpleado' => $request->numEmpleado,
                'fechaDesde' => $request->fechaDesde,
                'fechaHasta' => $request->fechaHasta,
                'claveIncapacidad' => $request->claveIncapacidad,
                'incapacidad' => $request->incapacidad,
                'dias' => $request->dias
            ];

            Log::info('Carga masiva de incapacidad:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->post($this->apiUrl . '/incapacidades/masivo', $data);

            if ($response->successful()) {
                $data = $response->json();

                return response()->json([
                    'success' => true,
                    'message' => 'Incapacidad creada exitosamente',
                    'data' => $data
                ]);
            }

            // Manejar errores específicos
            if ($response->status() == 400) {
                $errorData = $response->json();
                return response()->json([
                    'success' => false,
                    'message' => $errorData['mensaje'] ?? 'Error en la solicitud',
                    'errors' => $errorData['errores'] ?? null
                ], 400);
            }

            if ($response->status() == 404) {
                return response()->json([
                    'success' => false,
                    'message' => 'Empleado o incapacidad no encontrada'
                ], 404);
            }

            if ($response->status() == 409) {
                return response()->json([
                    'success' => false,
                    'message' => 'Ya existe una incapacidad para este período'
                ], 409);
            }

            return $this->errorResponse('Error al crear incapacidad masiva', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en storeMasivo:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al crear incapacidad masiva');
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