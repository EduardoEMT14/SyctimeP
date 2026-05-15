<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ConfiguracionController extends Controller
{
    private $microservicioUrl = 'http://localhost:8080/api/dashboards';

    // ==================== TARJETAS ====================

    /**
     * Obtener tarjetas del usuario
     */
    public function getTarjetasUsuario($pagina)
    {
        try {
            $token = session('Token_JWT');
            $token = str_replace('Bearer ', '', $token);

            Log::info('📤 Obteniendo tarjetas de usuario', [
                'pagina' => $pagina,
                'token' => substr($token, 0, 20) . '...'
            ]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout(10)->get("{$this->microservicioUrl}/cards/usuario/{$pagina}");

            if ($response->successful()) {
                return response()->json(
                    $response->json()
                );
            }

            Log::error('❌ Error obteniendo tarjetas', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([], $response->status());
        } catch (\Exception $e) {
            Log::error('❌ Excepción en getTarjetasUsuario: ' . $e->getMessage());
            return response()->json([], 500);
        }
    }

    /**
     * Obtener catálogo de tarjetas
     */
    public function getTarjetasCatalogo($pagina)
    {
        try {
            $token = session('Token_JWT');
            $token = str_replace('Bearer ', '', $token);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout(10)->get("{$this->microservicioUrl}/cards/catalogo/{$pagina}");

            if ($response->successful()) {
                return response()->json(
                    $response->json()
                );
            }

            return response()->json([], $response->status());
        } catch (\Exception $e) {
            Log::error('❌ Error en getTarjetasCatalogo: ' . $e->getMessage());
            return response()->json([], 500);
        }
    }

    /**
     * Guardar configuración de tarjetas
     */
    public function guardarTarjetas(Request $request, $pagina)
    {
        try {
            $token = session('Token_JWT');
            $token = str_replace('Bearer ', '', $token);

            $tarjetas = $request->all();

            Log::info('📤 Guardando tarjetas', [
                'pagina' => $pagina,
                'cantidad' => count($tarjetas),
                'data' => $tarjetas
            ]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout(10)->post("{$this->microservicioUrl}/cards/usuario/{$pagina}", $tarjetas);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Tarjetas guardadas correctamente'
                ]);
            }

            Log::error('❌ Error guardando tarjetas', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al guardar tarjetas'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('❌ Excepción en guardarTarjetas: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage()
            ], 500);
        }
    }

    // ==================== GRÁFICAS ====================

    /**
     * Obtener gráficas del usuario
     */
    public function getGraficasUsuario($pagina)
    {
        try {
            $token = session('Token_JWT');
            $token = str_replace('Bearer ', '', $token);

            Log::info('📊 Obteniendo gráficas de usuario', [
                'pagina' => $pagina,
                'token' => substr($token, 0, 20) . '...'
            ]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout(10)->get("{$this->microservicioUrl}/graphic/usuario/{$pagina}");

            if ($response->successful()) {
                return response()->json(
                    $response->json()
                );
            }

            Log::error('❌ Error obteniendo gráficas', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([], $response->status());
        } catch (\Exception $e) {
            Log::error('❌ Excepción en getGraficasUsuario: ' . $e->getMessage());
            return response()->json([], 500);
        }
    }

    /**
     * Obtener catálogo de gráficas
     */
    public function getGraficasCatalogo($pagina)
    {
        try {
            $token = session('Token_JWT');
            $token = str_replace('Bearer ', '', $token);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout(10)->get("{$this->microservicioUrl}/graphic/catalogo/{$pagina}");

            if ($response->successful()) {
                return response()->json(
                    $response->json()
                );
            }

            return response()->json([], $response->status());
        } catch (\Exception $e) {
            Log::error('❌ Error en getGraficasCatalogo: ' . $e->getMessage());
            return response()->json([], 500);
        }
    }

    /**
     * Guardar configuración de gráficas
     */
    public function guardarGraficas(Request $request, $pagina)
    {
        try {
            $token = session('Token_JWT');
            $token = str_replace('Bearer ', '', $token);

            $graficas = $request->all();

            Log::info('📤 Guardando gráficas', [
                'pagina' => $pagina,
                'cantidad' => count($graficas),
                'data' => $graficas
            ]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])->timeout(10)->post("{$this->microservicioUrl}/graphic/usuario/{$pagina}", $graficas);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Gráficas guardadas correctamente'
                ]);
            }

            Log::error('❌ Error guardando gráficas', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al guardar gráficas'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('❌ Excepción en guardarGraficas: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage()
            ], 500);
        }
    }

    // ==================== CONFIGURACIÓN COMPLETA ====================

    /**
     * Guardar configuración completa (tarjetas y gráficas)
     */
    public function guardarConfiguracionCompleta(Request $request, $pagina)
    {
        try {
            $token = session('Token_JWT');
            $token = str_replace('Bearer ', '', $token);

            $data = $request->all();
            $tarjetas = $data['tarjetas'] ?? [];
            $graficas = $data['graficas'] ?? [];

            $errores = [];

            // Guardar tarjetas
            if (!empty($tarjetas)) {
                $responseTarjetas = Http::withHeaders([
                    'Authorization' => 'Bearer ' . $token,
                    'Accept' => 'application/json',
                    'Content-Type' => 'application/json'
                ])->timeout(10)->post("{$this->microservicioUrl}/cards/usuario/{$pagina}", $tarjetas);

                if (!$responseTarjetas->successful()) {
                    $errores[] = 'Error en tarjetas';
                }
            }

            // Guardar gráficas
            if (!empty($graficas)) {
                $responseGraficas = Http::withHeaders([
                    'Authorization' => 'Bearer ' . $token,
                    'Accept' => 'application/json',
                    'Content-Type' => 'application/json'
                ])->timeout(10)->post("{$this->microservicioUrl}/graphic/usuario/{$pagina}", $graficas);

                if (!$responseGraficas->successful()) {
                    $errores[] = 'Error en gráficas';
                }
            }

            if (empty($errores)) {
                return response()->json([
                    'success' => true,
                    'message' => 'Configuración guardada correctamente'
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error en algunos elementos',
                'errores' => $errores
            ], 207);
        } catch (\Exception $e) {
            Log::error('❌ Excepción en guardarConfiguracionCompleta: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage()
            ], 500);
        }
    }
}