<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Log;
use Illuminate\Http\Request;
use App\Services\MicroservicioClient;
use Illuminate\Support\Facades\Session;

class AuthController extends Controller
{
    protected $microservicio;

    public function __construct()
    {
        $this->microservicio = new MicroservicioClient(8082);
    }

    public function showLoginForm()
    {
        return view('login');
    }
    public function login(Request $request)
    {
        $response = $this->microservicio->post('/login', [
            'user' => $request->usuario,
            'password' => $request->password
        ]);

        Log::info('Login response:', $response);

        if ($response['status'] === 200) {
            // Los datos están en $response['data']
            $data = $response['data'];

            // Guardar en sesión con los nombres correctos según la respuesta de Postman
            Session::put('User', $request->usuario);
            Session::put('nombre', $data['nombre']);
            Session::put('TE', $data['expires_in']);
            // CORREGIDO: usar 'acces_Token' como viene en la respuesta
            Session::put('Token_JWT', ($data['access_Token']));
            // CORREGIDO: el ID viene como 'ID' mayúscula
            Session::put('IdUsuario', $data['IdUsuario']);
            // CORREGIDO: el rol viene como 'role'
            Session::put('tipoUsuario', $data['tipoUsuario']);
            Session::put('tiempo', time());
            Session::put('Puesto', $data['Puesto']);

            // Log para verificar que se guardó correctamente
            Log::info('Token guardado en sesión:', [
                'token_preview' => Session::get('Token_JWT'),
                'tipo_usuario' => Session::get('tipoUsuario'),
                'id_usuario' => Session::get('IdUsuario')
            ]);

            return response()->json([
                'success' => true,
                'redirect' => '/dashboard'
            ]);
        }

        Log::warning('Login fallido para usuario: ' . $request->usuario);

        return response()->json([
            'success' => false,
            'message' => 'Credenciales incorrectas'
        ], 401);
    }
    public function resetPassword(Request $request)
    {
        $response = $this->microservicio->post('/auth-service/api/forgot-password', [
            'UserId' => $request->UserId
        ]);

        if ($response['status'] === 200) {
            return response()->json([
                'success' => true,
                'message' => 'Se envió un correo para restablecer su contraseña'
            ]);
        }

        $mensaje = 'Error en la solicitud';
        if (isset($response['data']['message'])) {
            $mensaje = $response['data']['message'];
        }

        return response()->json([
            'success' => false,
            'message' => $mensaje
        ], $response['status'] ?? 400);
    }

    public function verifyResetToken($UserId, $Token)
    {
        return view('auth.reset-password', [
            'UserId' => $UserId,
            'Token_Pass' => $Token
        ]);
    }

    public function updatePassword(Request $request)
    {
        $response = $this->microservicio->post('/auth-service/api/reset-password-token', [
            'UserId' => $request->UserId,
            'Token' => $request->Token,
            'Password' => $request->Password
        ]);

        if ($response['status'] === 200) {
            return response()->json([
                'success' => true,
                'message' => 'Contraseña actualizada correctamente'
            ]);
        }

        $mensaje = 'Error al actualizar la contraseña';
        if (isset($response['data']['message'])) {
            $mensaje = $response['data']['message'];
        }

        return response()->json([
            'success' => false,
            'message' => $mensaje
        ], $response['status'] ?? 400);
    }

    public function changePassword(Request $request)
    {
        Log::info('Entra Aqui');
        // Obtener el token JWT de la sesión
        $token = Session::get('Token_JWT');

        if (!$token) {
            Log::error('Intento de cambio de contraseña sin token JWT');
            return response()->json([
                'success' => false,
                'message' => 'No hay sesión activa'
            ], 401);
        }

        Log::info('Token JWT:', ['token' => $token]);

        // Preparar los datos para el microservicio
        $data = [
            'Password' => $request->input('Password'),
            'new_password' => $request->input('new_password'),
        ];

        Log::info('Enviando petición de cambio de contraseña al microservicio', [
            'data' => $data
        ]);

        // Usar el MicroservicioClient con el token
        $response = $this->microservicio->postWithToken('/auth-service/api/reset-password', $data, $token);

        Log::info('Respuesta del microservicio:', $response);

        if ($response['status'] === 200) {
            return response()->json([
                'success' => true,
                'message' => $response['data']['message'] ?? 'Contraseña actualizada correctamente'
            ]);
        }

        // Manejar errores específicos
        $mensaje = 'Error al cambiar la contraseña';

        if ($response['status'] === 401) {
            // Verificar si es error de contraseña o de token
            if (
                isset($response['data']['message']) &&
                (strpos($response['data']['message'], 'password') !== false ||
                    strpos($response['data']['message'], 'contraseña') !== false)
            ) {
                $mensaje = 'La contraseña actual es incorrecta';
            } else {
                $mensaje = 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.';
            }
        } elseif (isset($response['data']['message'])) {
            $mensaje = $response['data']['message'];
        }

        return response()->json([
            'success' => false,
            'message' => $mensaje
        ], $response['status'] ?? 400);
    }

    public function logout()
    {
        Session::flush();
        return redirect('/login');
    }
}
