<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class MicroservicioClient
{
    private $baseUrl;

    public function __construct($port = 8080)
    {
        $this->baseUrl = "localhost:8080";
    }

    public function post($endpoint, $data = [])
    {
        try {
            $response = Http::withOptions([
                'verify' => false,
                'timeout' => 30
            ])->post($this->baseUrl . $endpoint, $data);

            return [
                'status' => $response->status(),
                'data' => $response->json()
            ];
        } catch (\Exception $e) {
            Log::error('Error microservicio: ' . $e->getMessage());
            return [
                'status' => 500,
                'data' => ['message' => 'Error de conexión']
            ];
        }
    }

    // Nuevo método para peticiones con token
    public function postWithToken($endpoint, $data = [], $token = null)
    {
        try {
            $request = Http::withOptions([
                'verify' => false,
                'timeout' => 30
            ]);

            // Agregar token si existe
            if ($token) {
                $request = $request->withHeaders([
                    'Authorization' => $token
                ]);
            }

            $response = $request->post($this->baseUrl . $endpoint, $data);

            return [
                'status' => $response->status(),
                'data' => $response->json()
            ];
        } catch (\Exception $e) {
            Log::error('Error microservicio con token: ' . $e->getMessage());
            return [
                'status' => 500,
                'data' => ['message' => 'Error de conexión']
            ];
        }
    }
}
