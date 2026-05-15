<?php

namespace App\Http\Controllers\Reportes;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class RegistroBiometricoController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    /**
     * Obtener registros biométricos por usuario
     * GET /reporteria/registroempleado/registro_biometrico/usuario
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function getRegistrosPorUsuario(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Validar fecha inicio
            $inicio = $request->get('inicio');
            if (!$inicio) {
                return response()->json([
                    'success' => false,
                    'message' => 'La fecha de inicio es requerida'
                ], 422);
            }

            // Validar idUsuario
            $idUsuario = $request->get('idUsuario');
            if (!$idUsuario) {
                return response()->json([
                    'success' => false,
                    'message' => 'El ID de usuario es requerido'
                ], 422);
            }

            // Obtener parámetros de paginación
            $size = $request->has('size') ? intval($request->size) : 20;
            $page = $request->has('page') ? intval($request->page) : 0;

            // Construir URL
            $url = $this->apiUrl . '/reporteria/registro_biometrico?';
            $url .= "page=" . $page;
            $url .= "&size=" . $size;
            $url .= "&inicio=" . urlencode($inicio);
            $url .= "&idUsuario=" . intval($idUsuario);

            // Fecha fin (opcional)
            if ($request->has('fin') && $request->fin) {
                $url .= "&fin=" . urlencode($request->fin);
            }

            Log::info('Obteniendo registros biométricos - URL:', ['url' => $url]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])->timeout($this->timeout)->get($url);

            if ($response->successful()) {
                $data = $response->json();

                return response()->json([
                    'success' => true,
                    'data' => $this->transformarRegistros($data['datos'] ?? []),
                    'pagination' => [
                        'paginaActual' => $data['paginaActual'] ?? 0,
                        'totalRegistros' => $data['totalRegistros'] ?? 0,
                        'totalPaginas' => $data['totalPaginas'] ?? 0,
                        'esUltima' => $data['esUltima'] ?? true
                    ]
                ]);
            }

            Log::error('Error al obtener registros biométricos:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Error al obtener registros biométricos'
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getRegistrosPorUsuario:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Transformar los registros al formato esperado
     */
    private function transformarRegistros($registros)
    {
        $resultado = [];

        foreach ($registros as $registro) {
            $resultado[] = [
                'num_empleado' => $registro['num_Empleado'] ?? '',
                'nombre' => $registro['nombre'] ?? '',
                'fecha' => $registro['fecha'] ?? '',
                'hora' => $registro['hora'] ?? '',
                'dispositivo' => $registro['dispositivo'] ?? '',
                'texto' => $registro['texto'] ?? '',
                'fecha_hora' => $this->combinarFechaHora($registro['fecha'] ?? null, $registro['hora'] ?? null)
            ];
        }

        return $resultado;
    }

    /**
     * Combinar fecha y hora
     */
    private function combinarFechaHora($fecha, $hora)
    {
        if (!$fecha || !$hora) {
            return null;
        }

        try {
            $partes = explode('-', $fecha);
            if (count($partes) === 3) {
                $fechaFormateada = $partes[2] . '-' . $partes[1] . '-' . $partes[0];
                return $fechaFormateada . ' ' . $hora;
            }
            return $fecha . ' ' . $hora;
        } catch (\Exception $e) {
            return $fecha . ' ' . $hora;
        }
    }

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
}
