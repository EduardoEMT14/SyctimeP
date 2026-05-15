<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class DashboardController extends Controller
{
    private $microservicioUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    /**
     * Obtener el token JWT de la sesión
     */
    private function getAuthHeaders()
    {
        $jwtToken = session('Token_JWT');
        $jwtToken = str_replace('Bearer ', '', $jwtToken);

        return [
            'Authorization' => 'Bearer ' . $jwtToken,
            'Accept' => 'application/json',
            'Content-Type' => 'application/json'
        ];
    }

    /**
     * Página principal del dashboard
     */
    public function index()
    {
        return view('dashboard', [
            'tipoUsuario' => session('tipoUsuario', '3'),
            'userId' => session('idPersona', 0),
            'userName' => session('nombre', 'Usuario'),
            'jwtToken' => session('Token_JWT')
        ]);
    }

    /**
     * Proxy para datos del dashboard
     * SIMPLEMENTE REENVÍA LA SOLICITUD AL MICROSERVICIO
     */
    public function getDashboardData(Request $request)
    {
        try {
            $headers = $this->getAuthHeaders();

            // Construir URL del microservicio
            $endpoint = $request->input('tipo', 'personal') === 'personal'
                ? '/dashboard/personal'
                : '/dashboard/equipo';

            // Parámetros de la solicitud
            $params = array_filter([
                'periodo' => $request->input('periodo', 'mes'),
                'fecha' => $request->input('fecha', date('Y-m-d')),
                'comparar' => $request->input('comparar', true)
            ]);

            // REENVIAR al microservicio SIN MODIFICAR
            $response = Http::withHeaders($headers)
                ->timeout($this->timeout)
                ->get($this->microservicioUrl . $endpoint, $params);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            // Error del microservicio
            Log::error('Microservicio error', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener datos del dashboard',
                'status' => $response->status()
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en DashboardController: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Error de conexión con el servidor',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Proxy para datos analíticos (más detallados)
     * SIMPLEMENTE REENVÍA LA SOLICITUD AL MICROSERVICIO
     */
    public function getAnalyticsData(Request $request)
    {
        try {
            $headers = $this->getAuthHeaders();

            // Construir URL del microservicio
            $endpoint = $request->input('tipo', 'personal') === 'personal'
                ? '/analytics/personal'
                : '/analytics/equipo';

            // Parámetros de la solicitud
            $params = array_filter([
                'periodo' => $request->input('periodo', 'mes'),
                'fecha' => $request->input('fecha', date('Y-m-d')),
                'comparar' => $request->input('comparar', true),
                'evolucion' => $request->input('evolucion', true)
            ]);

            // REENVIAR al microservicio SIN MODIFICAR
            $response = Http::withHeaders($headers)
                ->timeout($this->timeout)
                ->get($this->microservicioUrl . $endpoint, $params);

            if ($response->successful()) {
                return response()->json($response->json());
            }

            Log::error('Microservicio analytics error', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener datos analíticos',
                'status' => $response->status()
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getAnalyticsData: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Error de conexión',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}