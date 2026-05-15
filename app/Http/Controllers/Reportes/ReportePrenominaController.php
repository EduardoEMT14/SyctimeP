<?php

namespace App\Http\Controllers\Reportes;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Session;

class ReportePrenominaController extends Controller
{
    private $apiUrl = 'http://localhost:8080/api/administracion/reporteria/prenomina';

    /**
     * Muestra la vista principal
     */
    public function index()
    {
        return view('reportes.prenomina');
    }

    /**
     * Consulta principal de prenómina con todos los filtros
     */
    public function consultar(Request $request)
    {
        try {
            set_time_limit(0);

            $token = $this->getToken();
            if (!$token) {
                return $this->unauthorizedResponse();
            }

            // Validar fecha inicio
            if (!$request->has('inicio') || !$request->inicio) {
                return response()->json([
                    'success' => false,
                    'message' => 'La fecha de inicio es requerida'
                ], 422);
            }

            // Parámetros de paginación
            $page = $request->has('page') ? intval($request->page) : 0;
            $size = $request->has('size') ? intval($request->size) : 20;

            // Construir URL base
            $url = $this->apiUrl . '?';
            $url .= "page=" . $page;
            $url .= "&size=" . $size;
            $url .= "&inicio=" . urlencode($request->inicio);

            // Fecha fin (opcional)
            if ($request->has('fin') && $request->fin) {
                $url .= "&fin=" . urlencode($request->fin);
            }

            // 🔥 Parámetros múltiples para usuarios (idUsuarios)
            if ($request->has('usuarios') && !empty($request->usuarios)) {
                $ids = explode(',', $request->usuarios);
                foreach ($ids as $id) {
                    if (trim($id)) {
                        $url .= "&idUsuarios=" . (int) trim($id);
                    }
                }
            }

            // 🔥 Parámetros múltiples para agrupaciones (idAgrupaciones)
            if ($request->has('agrupaciones') && !empty($request->agrupaciones)) {
                $ids = explode(',', $request->agrupaciones);
                foreach ($ids as $id) {
                    if (trim($id)) {
                        $url .= "&idAgrupaciones=" . (int) trim($id);
                    }
                }
            }

            // 🔥 Parámetros múltiples para conceptos (conceptos)
            if ($request->has('conceptos') && !empty($request->conceptos)) {
                $conceptosList = explode(',', $request->conceptos);
                foreach ($conceptosList as $concepto) {
                    if (trim($concepto)) {
                        $url .= "&conceptos=" . urlencode(trim($concepto));
                    }
                }
            }

            Log::info('URL Prenomina:', ['url' => $url]);

            $response = Http::withToken($token)
                ->get($url);

            if ($response->successful()) {
                $data = $response->json();
                return response()->json([
                    'success' => true,
                    'datos' => $data['datos'] ?? [],
                    'totalRegistros' => $data['totalRegistros'] ?? 0,
                    'totalPaginas' => $data['totalPaginas'] ?? 0,
                    'paginaActual' => $data['paginaActual'] ?? 0,
                    'esUltima' => $data['esUltima'] ?? true
                ]);
            }

            Log::error('Error respuesta API:', [
                'status' => $response->status(),
                'body' => $response->body()
            ]);

            return $this->errorResponse('Error en la consulta', $response->status());
        } catch (\Exception $e) {
            Log::error('Error en consultar prenomina: ' . $e->getMessage());
            return $this->serverErrorResponse('Error de conexión: ' . $e->getMessage());
        }
    }

    /**
     * Métodos de soporte
     */
    private function getToken()
    {
        $token = Session::get('Token_JWT');
        return $token ? str_replace('Bearer ', '', $token) : null;
    }

    private function unauthorizedResponse()
    {
        return response()->json(['success' => false, 'message' => 'Sesión no válida'], 401);
    }

    private function errorResponse($message, $status)
    {
        return response()->json(['success' => false, 'message' => $message], $status);
    }

    private function serverErrorResponse($message)
    {
        return response()->json(['success' => false, 'message' => $message], 500);
    }
}