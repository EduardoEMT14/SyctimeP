<?php

namespace App\Http\Controllers\Prenomina;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class FaltaController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion';
    private $timeout = 30;

    /**
     * Vista para faltas
     */
    public function index()
    {
        return view('prenomina.faltas.index');
    }

    /**
     * Obtener faltas por usuario
     * GET /faltas/usuario
     */
    public function getFaltasByUsuario(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            if (!$request->has('inicio') || !$request->inicio) {
                return response()->json([
                    'success' => false,
                    'message' => 'La fecha de inicio es requerida'
                ], 422);
            }

            // Usar size y page del frontend
            $size = $request->has('size') ? intval($request->size) : $request->get('size', 20);
            $page = $request->has('page') ? intval($request->page) : $request->get('page', 0);

            $params = [
                'page' => $page,
                'size' => $size,
                'inicio' => $request->inicio
            ];

            if ($request->has('fin') && $request->fin) {
                $params['fin'] = $request->fin;
            }

            if ($request->has('idUsuario') && $request->idUsuario) {
                $params['idUsuario'] = (int) $request->idUsuario;
            }

            if ($request->has('estatusABuscar') && $request->estatusABuscar) {
                $params['estatusABuscar'] = $request->estatusABuscar;
            }

            Log::info('Obteniendo faltas por usuario:', $params);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->get($this->apiUrl . '/faltas/usuario', $params);

            if ($response->successful()) {
                $data = $response->json();
                $datos = $data['datos'] ?? [];

                $datosTransformados = array_map(function ($item) {
                    return [
                        'idFalta' => $item['idRetardo'] ?? null,
                        'idPersona' => $item['usuario']['idPersona'] ?? null,
                        'usuario' => $item['usuario']['usuario'] ?? 'Sin usuario',
                        'nombre' => $item['usuario']['nombre'] ?? 'Sin nombre',
                        'numeroEmpleado' => $item['usuario']['numeroEmpleado'] ?? '',
                        'fecha' => $item['fecha'] ?? '',
                        'justificacion' => $item['justificacion'] ?? null,
                        'fechaJustificacion' => $item['fechaJustificacion'] ?? null,
                        'justificadoPor' => $item['usuarioJustificacion']['nombre'] ?? null,
                        'justificadoPorUsuario' => $item['usuarioJustificacion']['usuario'] ?? null,
                        'agrupaciones' => $item['agrupaciones'] ?? []
                    ];
                }, $datos);

                return response()->json([
                    'success' => true,
                    'data' => $datosTransformados,
                    'paginaActual' => $data['paginaActual'] ?? 0,
                    'totalRegistros' => $data['totalRegistros'] ?? 0,
                    'totalPaginas' => $data['totalPaginas'] ?? 0,
                    'esUltima' => $data['esUltima'] ?? true
                ]);
            }

            return $this->errorResponse('Error al obtener faltas', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getFaltasByUsuario:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener faltas');
        }
    }

    /**
     * Obtener faltas por agrupaciones
     * GET /faltas/agrupaciones
     */
    public function getFaltasByAgrupaciones(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            if (!$request->has('inicio') || !$request->inicio) {
                return response()->json([
                    'success' => false,
                    'message' => 'La fecha de inicio es requerida'
                ], 422);
            }

            // Usar size y page del frontend
            $size = $request->has('size') ? intval($request->size) : $request->get('size', 20);
            $page = $request->has('page') ? intval($request->page) : $request->get('page', 0);

            // Construir URL manualmente para los idsAgrupaciones
            $url = $this->apiUrl . '/faltas/agrupaciones?';
            $url .= "page=" . $page;
            $url .= "&size=" . $size;
            $url .= "&inicio=" . urlencode($request->inicio);

            if ($request->has('fin') && $request->fin) {
                $url .= "&fin=" . urlencode($request->fin);
            }

            // 👇 IMPORTANTE: Agregar idsAgrupaciones sin corchetes
            if ($request->has('idsAgrupaciones') && !empty($request->idsAgrupaciones)) {
                $idsAgrupaciones = $request->idsAgrupaciones;
                if (is_array($idsAgrupaciones)) {
                    foreach ($idsAgrupaciones as $id) {
                        $url .= "&idsAgrupaciones=" . (int) $id;
                    }
                } else {
                    $url .= "&idsAgrupaciones=" . (int) $idsAgrupaciones;
                }
            }

            if ($request->has('estatusABuscar') && $request->estatusABuscar) {
                $url .= "&estatusABuscar=" . urlencode($request->estatusABuscar);
            }

            Log::info('Obteniendo faltas por agrupaciones - URL:', ['url' => $url]);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->get($url);

            if ($response->successful()) {
                $data = $response->json();
                $datos = $data['datos'] ?? [];

                $datosTransformados = array_map(function ($item) {
                    return [
                        'idFalta' => $item['idRetardo'] ?? null,
                        'idPersona' => $item['usuario']['idPersona'] ?? null,
                        'usuario' => $item['usuario']['usuario'] ?? 'Sin usuario',
                        'nombre' => $item['usuario']['nombre'] ?? 'Sin nombre',
                        'numeroEmpleado' => $item['usuario']['numeroEmpleado'] ?? '',
                        'fecha' => $item['fecha'] ?? '',
                        'justificacion' => $item['justificacion'] ?? null,
                        'fechaJustificacion' => $item['fechaJustificacion'] ?? null,
                        'justificadoPor' => $item['usuarioJustificacion']['nombre'] ?? null,
                        'justificadoPorUsuario' => $item['usuarioJustificacion']['usuario'] ?? null,
                        'agrupaciones' => $item['agrupaciones'] ?? []
                    ];
                }, $datos);

                return response()->json([
                    'success' => true,
                    'data' => $datosTransformados,
                    'paginaActual' => $data['paginaActual'] ?? 0,
                    'totalRegistros' => $data['totalRegistros'] ?? 0,
                    'totalPaginas' => $data['totalPaginas'] ?? 0,
                    'esUltima' => $data['esUltima'] ?? true
                ]);
            }

            Log::error('Error API faltas/agrupaciones:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return $this->errorResponse('Error al obtener faltas', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en getFaltasByAgrupaciones:', ['error' => $e->getMessage()]);
            return $this->serverErrorResponse('Error al obtener faltas');
        }
    }

    /**
     * Justificar falta
     * POST /faltas/justificacion
     */
    public function justificarFalta(Request $request)
    {
        try {
            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            if (!$request->has('id_A_Justificar') || !$request->id_A_Justificar) {
                return response()->json([
                    'success' => false,
                    'message' => 'El ID a justificar es requerido'
                ], 422);
            }

            if (!$request->has('justificacion') || empty($request->justificacion)) {
                return response()->json([
                    'success' => false,
                    'message' => 'La justificación es requerida'
                ], 422);
            }

            $data = [
                'id_A_Justificar' => (int) $request->id_A_Justificar,
                'justificacion' => $request->justificacion
            ];

            Log::info('Justificando falta:', $data);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $token,
                'Accept' => 'application/json',
                'Content-Type' => 'application/json'
            ])
                ->timeout($this->timeout)
                ->post($this->apiUrl . '/faltas/justificacion', $data);

            if ($response->successful()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Falta justificada correctamente',
                    'data' => $response->json()
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Error al justificar: ' . $response->body()
            ], $response->status());
        } catch (\Exception $e) {
            Log::error('Error en justificarFalta:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Error de conexión'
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
