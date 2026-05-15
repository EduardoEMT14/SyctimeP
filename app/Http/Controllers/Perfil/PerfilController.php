<?php

namespace App\Http\Controllers\Perfil;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class PerfilController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    public function getInfoUsuario()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }
            $id = Session::get('IdUsuario');

            Log::info('Obteniendo usuario por ID:', ['id' => $id]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/buscar/usuarios/usuario/' . $id);

            if ($response->successful()) {
                $usuario = $response->json();

                // Log para depuración
                Log::info('Usuario obtenido:', ['id' => $usuario['idPersona'] ?? 'unknown']);

                return response()->json([
                    'success' => true,
                    'data' => $usuario
                ]);
            }

            Log::error('Error al obtener usuario por ID:', [
                'id' => $id,
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Usuario no encontrado'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getUsuarioById:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    public function getInfoCambiosUsuario()
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }
            $id = Session::get('IdUsuario');

            Log::info('Obteniendo usuario por ID:', ['id' => $id]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($this->apiUrl . '/buscar/usuarios/cambios/' . $id);

            if ($response->successful()) {
                $usuarioCambios = $response->json();

                // Log para depuración
                Log::info('Usuario obtenido:', ['id' => $usuarioCambios]);

                return response()->json([
                    'success' => true,
                    'data' => $usuarioCambios
                ]);
            }

            Log::error('Error al obtener usuario por ID:', [
                'id' => $id,
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Usuario no encontrado'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getUsuarioById:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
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
            'message' => 'Sesión no válida'
        ], 401);
    }
}
