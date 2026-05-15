<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Session;

class CheckSessionExpiration
{
    public function handle(Request $request, Closure $next)
    {
        if (Session::has('tiempo') && Session::has('TE')) {
            $tiempoInicio = Session::get('tiempo');
            $expiraEn = Session::get('TE');
            $tiempoActual = time();

            if (($tiempoActual - $tiempoInicio) > $expiraEn) {
                // Sesión expirada
                Session::flush();
                return redirect('/login')->with('error', 'Sesión expirada');
            }
        }

        return $next($request);
    }
}