<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Session;
use Illuminate\Support\Facades\Log;

class CheckSession
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return mixed
     */
    public function handle(Request $request, Closure $next)
    {
        // Verificar si existe la sesión y el tiempo de expiración
        if (!Session::has('User') || !Session::has('TE') || !Session::has('tiempo')) {
            Log::info('Sesión no encontrada, redirigiendo a login');
            return redirect('/login')->with('message', 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.');
        }

        // Calcular tiempo transcurrido
        $tiempoInicio = Session::get('tiempo');
        $tiempoExpiracion = Session::get('TE'); // Tiempo de expiración en segundos
        $tiempoActual = time();
        $tiempoTranscurrido = $tiempoActual - $tiempoInicio;

        // Verificar si la sesión ha expirado
        if ($tiempoTranscurrido > $tiempoExpiracion) {
            Log::info('Sesión expirada, redirigiendo a login');
            Session::flush();
            return redirect('/login')->with('message', 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.');
        }

        // Actualizar el tiempo de sesión (opcional, para mantenerla activa)
        // Session::put('tiempo', time());

        return $next($request);
    }
}