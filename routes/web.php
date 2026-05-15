<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\CatalogoController;
use App\Http\Controllers\UbicacionCatalogoController;

use App\Http\Controllers\Perfil\PerfilController;

use App\Http\Controllers\Reportes\ReporteVerticalController;
use App\Http\Controllers\Reportes\ReporteDiarioPuestoController;
use App\Http\Controllers\Reportes\ReporteDiarioTurnoController;
use App\Http\Controllers\Reportes\ReporteTiempoLaboradoController;
use App\Http\Controllers\Reportes\ReporteHorizontalController;
use App\Http\Controllers\Reportes\RegistrosExitososController;
use App\Http\Controllers\Reportes\RegistroEmpleadoController;
use App\Http\Controllers\Reportes\RegistroBiometricoController;
use App\Http\Controllers\Reportes\ReportePrenominaController;
use App\Http\Controllers\Reportes\ReporteComidaController;

use App\Http\Controllers\Persona\PersonasController;
use App\Http\Controllers\Prenomina\FaltaController;
use App\Http\Controllers\Prenomina\RetardoController;
use App\Http\Controllers\Prenomina\IncapacidadesController;
use App\Http\Controllers\Prenomina\ComedorController;
use App\Http\Controllers\Prenomina\TiempoExtraController;
use App\Http\Controllers\Prenomina\SolicitudController;
use App\Http\Controllers\Prenomina\PrenominaController;

use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\Configuracion\AgrupacionController;
use App\Http\Controllers\Configuracion\HorarioController;
use App\Http\Controllers\Configuracion\VacacionController;
use App\Http\Controllers\Configuracion\DiaFestivoController;
use App\Http\Controllers\Configuracion\PuestoController;
use App\Http\Controllers\Configuracion\TurnoController;
use App\Http\Controllers\Configuracion\DispositivoController;
use App\Http\Controllers\Configuracion\EmpleadoController;
use App\Http\Controllers\Configuracion\PermisosController;
use App\Http\Controllers\Configuracion\PlantillaEmpleadoController;
use App\Http\Controllers\Configuracion\GeolocalizacionController;
use App\Http\Controllers\Configuracion\ReconocimientoFacialController;

use App\Http\Controllers\Solicitudes\PermisoController;
use App\Http\Controllers\Solicitudes\CambioDatosController;
use App\Http\Controllers\Solicitudes\VacacionesController;

use App\Http\Controllers\Cargas\PermisoMasivoController;
use App\Http\Controllers\Cargas\IncapacidadMasivoController;
use App\Http\Controllers\Cargas\RegistrosMasivosController;

// ==================== RUTAS PÚBLICAS ====================
Route::middleware(['web'])->group(function () {
    Route::redirect('/', '/login');

    Route::controller(AuthController::class)->group(function () {
        Route::get('/login', 'showLoginForm')->name('login');
        Route::post('/login', 'login');
        Route::get('/logout', 'logout')->name('logout')->withoutMiddleware(['auth.session']);
        Route::post('/login/biometric', [AuthController::class, 'loginBiometric'])->name('login.biometric');
        Route::post('/forgot-password', 'resetPassword')->name('password.forgot');
        Route::get('/reset-password/{UserId}/{Token}', 'verifyResetToken')->name('password.reset');
        Route::post('/update-password', 'updatePassword')->name('password.update');
    });
});

// ==================== RUTAS PROTEGIDAS ====================
Route::middleware(['web', 'auth.session'])->group(function () {

    // Perfil
    Route::prefix('perfil')->name('perfil.')->controller(PerfilController::class)->group(function () {
        Route::get('/data', 'getInfoUsuario')->name('data');
        Route::get('/dataCambios', 'getInfoCambiosUsuario')->name('dataCambios');
        Route::post('/update', 'updatePerfil')->name('update');
        Route::get('/empleado/{id}', 'getEmpleadoData')->name('empleado.data');
        Route::post('/empleado/{id}/update', 'updateEmpleado')->name('empleado.update');
    });


    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    // ========== API ROUTES ==========
    Route::prefix('api')->name('api.')->group(function () {
        // Contrasenias
        Route::get('/cambiar-password', [AuthController::class, 'changePassword']);
        // Catálogos API
        Route::prefix('catalogos')->name('catalogos.')->controller(CatalogoController::class)->group(function () {
            Route::get('/', 'getCatalogos')->name('lista');
            Route::get('/perfil', 'getCatalogosPerfil')->name('perfil');
            Route::get('/editables/{nombre}', 'getEditable')->name('editables.get');
            Route::post('/editables/{nombre}', 'storeEditable')->name('editables.store');
            Route::patch('/editables/{nombre}', 'updateEditable')->name('editables.update');
            Route::patch('/editables/baja/{nombre}', 'darBajaCatalogo')->name('editables.baja');
            Route::get('/registro_patronal', 'getRegistroPatronal')->name('registro_patronal');
            Route::get('/tipo_nomina', 'getTipoNomina')->name('tipo_nomina');
            Route::get('/domicilio/{cp}', 'getDomicilioByCP')->name('domicilio');
            Route::get('/{nombre}', 'getCatalogo')->name('detalle');
            Route::get('/fijos/TIPOSANGRE', [CatalogoController::class, 'getTipoSangre']);
            Route::get('/fijos/ESTUDIO', [CatalogoController::class, 'getEstudio']);
        });

        // AGRUPACIONES API
        Route::prefix('agrupaciones')->name('agrupaciones.')->controller(AgrupacionController::class)->group(function () {
            Route::get('/', 'getAgrupaciones')->name('lista');
            Route::post('/', 'storeAgrupacion')->name('store');
            Route::patch('/nombre', 'updateAgrupacionNombre')->name('update.nombre');
            Route::post('/agrupacion', 'storeAgrupacionElemento')->name('store.elemento');
            Route::patch('/agrupacion', 'updateAgrupacionElemento')->name('update.elemento');
            Route::patch('/agupacionnombre/baja/{idNombre}', 'darBajaAgrupacionNombre')->name('baja.nombre');
            Route::patch('/agupacion/baja/{idNombre}', 'darBajaAgrupacionElemento')->name('baja.elemento');
            Route::get('/para_filtros', 'getAgrupacionesParaFiltros')->name('para_filtros');
            // Carga masiva
            Route::post('/carga-masiva', 'cargaMasivaArchivo')->name('carga.masiva');
            Route::post('/carga-masiva-tabla', 'cargaMasivaTabla')->name('carga.masiva.tabla');
            Route::post('/carga-masiva-guardar', [AgrupacionController::class, 'cargaMasivaAgrupacionesGuardar'])->name('carga.masiva.guardar');
            Route::get('/plantilla', 'descargarPlantilla')->name('plantilla');
            Route::get('/{id}', 'getAgrupacionById')->name('show');
        });

        // HORARIOS API - CORREGIDO
        Route::prefix('horarios')->name('horarios.')->controller(HorarioController::class)->group(function () {
            Route::get('/', 'getHorarios')->name('lista');
            Route::post('/', 'storeHorario')->name('store');
            Route::patch('/', 'updateHorario')->name('update');
            Route::get('/{id}', 'getHorarioById')->name('show');
            Route::patch('/baja', 'darBajaHorario')->name('baja');
            
        });

        Route::prefix('permisos')->group(function () {
            Route::get('/', [PermisosController::class, 'getPermisos']);
            Route::post('/', [PermisosController::class, 'storePermiso']);
            Route::patch('/', [PermisosController::class, 'updatePermiso']);
            Route::post('/guardar-relaciones', [PermisosController::class, 'agregarRelaciones']);
            Route::patch('/eliminar-relaciones', [PermisosController::class, 'eliminarRelaciones']);
            Route::patch('/estatus', [PermisosController::class, 'cambiarEstatus']);
            Route::patch('/baja', [PermisosController::class, 'darBajaPermiso']);
            Route::get('/vista/index', [PermisosController::class, 'index'])->name('configuracion.permisos.index');
            Route::get('/vista/create', [PermisosController::class, 'create'])->name('configuracion.permisos.create');
            Route::get('/vista/edit/{id}', [PermisosController::class, 'edit'])->name('configuracion.permisos.edit');
            Route::get('/{id}', [PermisosController::class, 'getPermisoById']);
        });

        Route::prefix('configuracion/empleado')->group(function () {

            Route::get('/carga-masiva/empleados/plantilla', [PlantillaEmpleadoController::class, 'descargarPlantilla']);
            // Endpoints de campos
            Route::get('/campos', [EmpleadoController::class, 'getCamposCatalogos']);
            Route::get('/campos/{nombre}', [EmpleadoController::class, 'getCamposByCatalogo']);
            Route::patch('/campos', [EmpleadoController::class, 'updateCampo']);

            // Endpoints de usuarios/empleados
            Route::get('/', [EmpleadoController::class, 'index']);

            // Endpoints para crear usuarios
            Route::post('/basico', [EmpleadoController::class, 'storeUsuarioBasico']);
            Route::post('/completo', [EmpleadoController::class, 'storeEmpleadoCompleto']);
            Route::post('/carga-masiva/leer', [EmpleadoController::class, 'cargaMasivaArchivo'])->name('empleado.carga.masiva.leer');

            // Endpoint para actualizar usuario
            Route::patch('/', [EmpleadoController::class, 'updateUsuarioCompleto']);
            Route::get('/{id}', [EmpleadoController::class, 'show']); // ← Genérica al final
        });

        // VACACIONES API - CORREGIDO
        Route::prefix('vacaciones')->name('vacaciones.')->controller(VacacionController::class)->group(function () {
            Route::get('/', 'getVacaciones')->name('lista');
            // Rutas específicas PRIMERO
            Route::post('/config', 'addConfiguracion')->name('config.add');
            Route::patch('/config', 'updateConfiguracion')->name('config.update');
            Route::get('/razones-sociales', 'getRazonesSociales')->name('razones-sociales');
            Route::post('/', 'storeVacacion')->name('store');
            Route::patch('/', 'updateVacacion')->name('update');
            Route::delete('/', 'deleteVacacion')->name('delete');
            Route::get('/{id}', 'getVacacionById')->name('show');
        });

        // DÍAS FESTIVOS API 
        Route::prefix('diasfestivos')->name('diasfestivos.')->controller(DiaFestivoController::class)->group(function () {
            Route::get('/', 'getDiasFestivos')->name('lista');
            Route::get('/year', 'getDiasFestivosYear')->name('year');
            Route::post('/', 'storeDiaFestivo')->name('store');
            Route::patch('/', 'updateDiaFestivo')->name('update');
            Route::get('/{id}', 'getDiaFestivoById')->name('show');

            Route::patch('/baja', [DiaFestivoController::class, 'darBajaDiaFestivo'])->name('api.diasfestivos.baja');
            Route::patch('/eliminar-relaciones', [DiaFestivoController::class, 'eliminarRelaciones'])->name('api.diasfestivos.eliminar.relaciones');
            Route::post('/guardar-relaciones', [DiaFestivoController::class, 'storeRelacion'])->name('api.diasfestivos.guardar.relaciones');
            Route::patch('/baja-genero', [DiaFestivoController::class, 'eliminarGenero']);
        });

        // PUESTOS API
        Route::prefix('puestos')->name('puestos.')->controller(PuestoController::class)->group(function () {
            Route::get('/buscarPuestos', [PuestoController::class, 'buscarPuestos'])->name('puestos.buscar');
            Route::get('/', 'getPuestos')->name('lista');
            Route::get('/{id}', 'getPuestoById')->name('show');
            Route::post('/guardar', 'storePuesto')->name('store');
            Route::patch('/actualizar', 'updatePuesto')->name('update');
            Route::patch('/baja', 'darBajaPuesto')->name('baja');
            Route::patch('/agrupaciones/baja', 'darBajaAgrupacionPuesto')->name('agrupaciones.baja');
            Route::post('/agrupaciones/asignar', 'asignarAgrupacion')->name('agrupaciones.asignar');
            Route::get('/agrupaciones', 'getAgrupacionesPuesto')->name('agrupaciones.lista');
            Route::post('/carga-masiva/leer', 'cargaMasivaLeer')->name('carga.masiva.leer');
            Route::post('/carga-masiva/guardar', 'cargaMasivaGuardar')->name('carga.masiva.guardar');
            Route::get('/carga-masiva/plantilla', 'descargarPlantilla')->name('carga.masiva.plantilla');
        });

        // TURNOS API
        Route::prefix('turnos')->name('turnos.')->controller(TurnoController::class)->group(function () {
            Route::get('/', 'getTurnos')->name('lista');
            Route::get('/{id}', 'getTurnoById')->name('show');
            Route::post('/guardar', 'storeTurno')->name('store');
            Route::patch('/actualizar', 'updateTurno')->name('update');
            Route::patch('/baja', 'darBajaTurno')->name('baja');
            Route::get('/horarios', 'getHorarios')->name('horarios');
            // Métodos adicionales para cambio masivo
            Route::patch('/cambio_turno', 'cambioTurno')->name('cambio');
            Route::post('/cambio_turno/leer', 'leerArchivoExcelCambioTurno')->name('cambio.leer');
            Route::get('/cambio_turno/plantilla', 'descargarPlantillaCambioTurno')->name('cambio.plantilla');
        });

        // DISPOSITIVOS API 
        Route::prefix('dispositivos')->name('dispositivos.')->controller(DispositivoController::class)->group(function () {
            Route::get('/', [DispositivoController::class, 'getDispositivos'])->name('api.dispositivos.list');
            Route::get('/{id}', [DispositivoController::class, 'getDispositivo'])->name('api.dispositivos.show');
            Route::post('/', [DispositivoController::class, 'store'])->name('api.dispositivos.store');
            Route::patch('/', [DispositivoController::class, 'update'])->name('api.dispositivos.update');
            Route::patch('/baja', [DispositivoController::class, 'darBaja'])->name('api.dispositivos.baja');
            Route::get('/sincronizacion', [DispositivoController::class, 'getDispositivosConEstado'])->name('api.dispositivos.sincronizacion.list');
            Route::patch('/sincronizacion/{idDispositivo}', [DispositivoController::class, 'sincronizarDispositivo'])->name('api.dispositivos.sincronizacion.sync');
            Route::get('/horafecha/{idDispositivo}', [DispositivoController::class, 'getFechaHora'])->name('api.dispositivos.horafecha.show');
            Route::patch('/horafecha', [DispositivoController::class, 'actualizarFechaHora'])->name('api.dispositivos.horafecha.update');
        });

        // Solicitudes API
        Route::prefix('solicitudes/permisos')->controller(PermisoController::class)->group(function () {
            Route::get('/por_autorizar', 'porAutorizar');
            Route::get('/disponibles', 'disponibles');
            Route::get('/las_mias', 'lasMias');
            Route::get('/estados', 'estados');
            Route::post('/', 'store');
            Route::patch('/', 'update');

            // NUEVAS RUTAS - Carga Masiva
            Route::post('/masivo', [PermisoController::class, 'cargaMasiva']);
            Route::post('/masivo/leer-excel', [PermisoController::class, 'leerExcelCargaMasiva']);
            // NUEVAS RUTAS - Borrado Masivo
            Route::patch('/masivo/baja', [PermisoController::class, 'borradoMasivo']);
            Route::post('/masivo/leer-borrado', [PermisoController::class, 'leerExcelBorradoMasivo']);
        });

        // Cambios de Datos
        Route::prefix('buscar/usuarios')->controller(CambioDatosController::class)->group(function () {
            Route::get('/subordinados/cambios', 'cambiosSubordinados');
            Route::get('/mis_cambios', 'misCambios');
        });

        Route::get('/buscar/usuarios/jefes_por_puesto', [PersonasController::class, 'buscarJefesPorPuesto']);
        Route::get('/buscar/usuarios/puesto_jefe_turno_ingreso', [PersonasController::class, 'buscarUsuariosPuestoJefeTurnoIngreso']);
        Route::get('/buscar/usuarios/ingreso_baja', [PersonasController::class, 'buscarUsuariosIngresoBaja']);


        Route::prefix('usuario/autorizacion')->controller(CambioDatosController::class)->group(function () {
            Route::patch('/cambios', 'autorizarCambios');
        });

        // Reportes API
        Route::prefix('reportes')->name('reportes.')->group(function () {

            // Diario Puesto
            Route::controller(ReporteDiarioPuestoController::class)->prefix('diario-puesto')->name('diario-puesto.')->group(function () {
                Route::post('/generar', 'generar')->name('generar');
                Route::post('/exportar', 'exportar')->name('exportar');
            });

            // Diario Turno
            Route::controller(ReporteDiarioTurnoController::class)->prefix('diario-turno')->name('diario-turno.')->group(function () {
                Route::get('/agrupaciones', 'getAgrupaciones')->name('agrupaciones');
                Route::post('/generar', 'generar')->name('generar');
                Route::post('/exportar', 'exportar')->name('exportar');
            });

            // Tiempo Laborado
            Route::controller(ReporteTiempoLaboradoController::class)->prefix('tiempo-laborado')->name('tiempo-laborado.')->group(function () {
                Route::get('/agrupaciones', 'getAgrupaciones')->name('agrupaciones');
                Route::post('/generar', 'generar')->name('generar');
                Route::post('/exportar', 'exportar')->name('exportar');
            });
        });

        // Ubicacion API - YA ESTÁ BIEN (sin ruta genérica {id})
        Route::prefix('ubicacion')->group(function () {
            Route::get('/paises', [UbicacionCatalogoController::class, 'getPaises']);
            Route::get('/todos', [UbicacionCatalogoController::class, 'getTodosCatalogos']);
            Route::get('/estados/{idPais}', [UbicacionCatalogoController::class, 'getEstados']);
            Route::get('/ciudades/{idPais}/{idEstado}', [UbicacionCatalogoController::class, 'getCiudades']);
            Route::get('/colonias/{idPais}/{idEstado}/{idCiudad}', [UbicacionCatalogoController::class, 'getColonias']);
            Route::get('/buscar-cp/{cp}', [UbicacionCatalogoController::class, 'buscarPorCP']);
        });

        // Vacaciones
        Route::prefix('solicitudes/vacaciones')->group(function () {
            Route::get('/disponible', [VacacionesController::class, 'disponible']);
            Route::get('/por_autorizar', [VacacionesController::class, 'porAutorizar']);
            Route::get('/las_mias', [VacacionesController::class, 'lasMias']);
            Route::get('/subordinados', [VacacionesController::class, 'subordinados']);
            Route::get('/jefes', [VacacionesController::class, 'jefes']);
            Route::post('/', [VacacionesController::class, 'store']);
            Route::patch('/', [VacacionesController::class, 'update']);
        });

        // Rutas para faltas (Pre Nómina)
        Route::prefix('prenomina')->group(function () {
            // Faltas
            Route::get('/faltas/usuario', [FaltaController::class, 'getFaltasByUsuario'])->name('api.faltas.usuario');
            Route::get('/faltas/agrupaciones', [FaltaController::class, 'getFaltasByAgrupaciones'])->name('api.faltas.agrupaciones');
            Route::post('/faltas/justificacion', [FaltaController::class, 'justificarFalta'])->name('api.faltas.justificacion');

            // Restardo
            Route::get('/retardos/usuario', [RetardoController::class, 'getRetardosByUsuario'])->name('api.retardos.usuario');
            Route::get('/retardos/agrupaciones', [RetardoController::class, 'getRetardosByAgrupaciones'])->name('api.retardos.agrupaciones');
            Route::post('/retardos/justificacion', [RetardoController::class, 'justificarRetardo'])->name('api.retardos.justificacion');
            Route::get('/retardos/{id}', [RetardoController::class, 'getRetardoById'])->name('api.retardos.show');

            // Incapacidades
            Route::get('/incapacidades/usuario', [IncapacidadesController::class, 'getIncapacidadesByUsuario'])->name('api.incapacidades.usuario');
            Route::get('/incapacidades/agrupaciones', [IncapacidadesController::class, 'getIncapacidadesByAgrupaciones'])->name('api.incapacidades.agrupaciones');
            Route::post('incapacidades', [IncapacidadesController::class, 'storeIncapacidad'])->name('api.incapacidades.store');
            Route::patch('/incapacidades', [IncapacidadesController::class, 'updateIncapacidad'])->name('api.incapacidades.update');
            Route::patch('/incapacidades/baja', [IncapacidadesController::class, 'bajaIncapacidad'])->name('api.incapacidades.baja');
            Route::get('/incapacidades/{id}', [IncapacidadesController::class, 'getIncapacidadById'])->name('api.incapacidades.show');

            // Comedor
            Route::get('/comedor/usuario', [ComedorController::class, 'getComedorByUsuario']);
            Route::get('/comedor/agrupaciones', [ComedorController::class, 'getComedorByAgrupaciones']);
            Route::get('/comedor/{id}', [ComedorController::class, 'getComedorById']);
            Route::post('/comedor/', [ComedorController::class, 'store']);
            Route::patch('/comedor/', [ComedorController::class, 'update']);
            Route::delete('/comedor/{id}', [ComedorController::class, 'destroy']);
            Route::patch('/comedor/estatus', [ComedorController::class, 'cambiarEstatus']);

            // Tiempo extra
            Route::get('/tiempoextra', [TiempoExtraController::class, 'index'])->name('prenomina.tiempoextra');
            Route::get('/tiempoextra/usuario', [TiempoExtraController::class, 'getTiempoExtraByUsuario']);
            Route::get('/tiempoextra/agrupaciones', [TiempoExtraController::class, 'getTiempoExtraByAgrupaciones']);
            Route::post('/tiempoextra', [TiempoExtraController::class, 'storeTiempoExtra']);
            Route::patch('/tiempoextra', [TiempoExtraController::class, 'updateTiempoExtra']);
            Route::delete('/tiempoextra', [TiempoExtraController::class, 'deleteTiempoExtra']);
            Route::patch('/tiempoextra/autorizacion', [TiempoExtraController::class, 'autorizacionTiempoExtra']);
            Route::post('/tiempoextra/rechazar', [TiempoExtraController::class, 'rechazarTiempoExtra']);

            // Solicitudes
            Route::get('/solicitudes/administrador', [SolicitudController::class, 'getSolicitudes'])->name('api.solicitudes.todas');
            Route::get('/solicitudes/permisos/persona', [SolicitudController::class, 'getSolicitudesByPersona'])->name('api.solicitudes.persona');
            Route::get('/solicitudes/permisos/filtros', [SolicitudController::class, 'getSolicitudesByFiltro'])->name('api.solicitudes.filtros');
            Route::get('solicitudes/permisos/agrupaciones', [SolicitudController::class, 'getSolicitudesByAgrupaciones'])->name('api.solicitudes.agrupaciones');
            Route::get('/solicitudes/permiso/{id}', [SolicitudController::class, 'getSolicitudById'])->name('api.solicitudes.show');
            Route::patch('/solicitudes/permisos/cambio_estado', [SolicitudController::class, 'cambiarEstadoSolicitud'])->name('api.solicitudes.cambio_estado');
            Route::get('/solicitudes/permisos/disponibles', [SolicitudController::class, 'getPermisosDisponibles'])->name('api.solicitudes.permisos.disponibles');
            Route::get('/solicitudes/permisos/las_mias', [SolicitudController::class, 'getMisPermisos'])->name('api.solicitudes.permisos.mis_permisos');
            Route::get('/solicitudes/permisos/por_autorizar', [SolicitudController::class, 'getPermisosPorAutorizar'])->name('api.solicitudes.permisos.pendientes');
            Route::get('/solicitudes/permisos/estados', [SolicitudController::class, 'getEstadosSolicitudes'])->name('api.solicitudes.permisos.estados');
            Route::post('/solicitudes/permisos', [SolicitudController::class, 'storePermiso'])->name('api.solicitudes.permiso.store');
            Route::patch('/solicitudes/permisos', [SolicitudController::class, 'updatePermiso'])->name('api.solicitudes.permiso.update');
            Route::get('/solicitudes/vacaciones/disponible', [SolicitudController::class, 'getVacacionesDisponibles'])->name('api.solicitudes.vacaciones.disponible');
            Route::get('/solicitudes/vacaciones/por_autorizar', [SolicitudController::class, 'getVacacionesPorAutorizar'])->name('api.solicitudes.vacaciones.pendientes');
            Route::get('/solicitudes/vacaciones/las_mias', [SolicitudController::class, 'getMisVacaciones'])->name('api.solicitudes.vacaciones.mis_vacaciones');
            Route::post('/solicitudes/vacaciones', [SolicitudController::class, 'storeVacacion'])->name('api.solicitudes.vacaciones.store');
            Route::patch('/solicitudes/vacaciones', [SolicitudController::class, 'updateVacacion'])->name('api.solicitudes.vacaciones.update');
            Route::get('/solicitudes/exportar', [SolicitudController::class, 'getSolicitudesParaExportar']);



            Route::post('/carga-masiva/leer', [PrenominaController::class, 'cargaMasivaLeer']);
            Route::post('/carga-masiva/procesar', [PrenominaController::class, 'cargaMasivaProcesar']);
            Route::get('/carga-masiva/plantilla', [PrenominaController::class, 'descargarPlantilla']);
            Route::post('/preregistros/masivo', [RegistrosMasivosController::class, 'storeMasivo'])->name('cargas.preregistros.store');
        });


        // Personas
        Route::prefix('personas')->controller(PersonasController::class)->group(function () {
            Route::get('/', 'index')->name('personas.index');
            Route::get('/buscar/usuarios', 'buscarUsuarios')->name('buscar.usuarios');
            Route::get('/buscar/usuarios/por-nombre', 'buscarUsuariosPorNombre')->name('buscar.usuarios.por-nombre');
            Route::get('/usuarios/{id}', 'getUsuarioById')->name('usuarios.show');
            Route::get('/usuario/numero_empleado', 'getUltimoNumeroEmpleado')->name('usuarios.ultimo-numero');
            Route::get('/buscar/usuarios/puesto_jefe_turno_ingreso', [PersonasController::class, 'buscarUsuariosPuestoJefeTurnoIngreso']);
            Route::get('/buscar/usuarios/ingreso_baja', [PersonasController::class, 'buscarUsuariosIngresoBaja']);
            Route::patch('/usuario/baja', [PersonasController::class, 'darBajaUsuario']);
        });

        // Reportes
        Route::prefix('reportes')->group(function () {
            // Vertical
            Route::get('/vertical', [ReporteVerticalController::class, 'index'])->name('reportes.vertical');
            Route::get('/vertical/catalogos', [ReporteVerticalController::class, 'catalogos']);
            Route::get('/vertical/usuarios', [ReporteVerticalController::class, 'porUsuarios']);
            Route::get('/vertical/usuario', [ReporteVerticalController::class, 'porUsuario']);
            Route::get('/vertical/razon-social-nomina', [ReporteVerticalController::class, 'porRazonSocialNomina']);
            Route::get('/vertical/agrupaciones', [ReporteVerticalController::class, 'porAgrupaciones']);
            Route::get('/vertical/buscar-usuarios', [ReporteVerticalController::class, 'buscarUsuarios']);

            // Horizontal
            Route::get('/horizontal', [ReporteHorizontalController::class, 'index'])->name('reportes.horizontal');
            Route::get('/horizontal/catalogos', [ReporteHorizontalController::class, 'catalogos']);
            Route::get('/horizontal/usuarios', [ReporteHorizontalController::class, 'porUsuarios']);
            Route::get('/horizontal/usuario', [ReporteHorizontalController::class, 'porUsuario']);
            Route::get('/horizontal/razon-social-nomina', [ReporteHorizontalController::class, 'porRazonSocialNomina']);
            Route::get('/horizontal/agrupaciones', [ReporteHorizontalController::class, 'porAgrupaciones']);

            Route::prefix('comida')->group(function () {
                Route::get('/catalogos', [ReporteComidaController::class, 'catalogos']);
                Route::get('/por-usuarios', [ReporteComidaController::class, 'porUsuarios']);
                Route::get('/por-agrupaciones', [ReporteComidaController::class, 'porAgrupaciones']);
                Route::get('/por-razon-social', [ReporteComidaController::class, 'porRazonSocial']);
                Route::get('/por-nomina', [ReporteComidaController::class, 'porNomina']);
                Route::get('/consulta-combinada', [ReporteComidaController::class, 'consultaCombinada']);
            });
        });

        Route::prefix('analytics')->name('analytics.')->controller(AnalyticsController::class)->group(function () {
            Route::get('/datos', 'getDatosAnaliticos')->name('datos');
            Route::get('/resumen', 'getResumen')->name('resumen');
            Route::get('/evolucion', 'getEvolucion')->name('evolucion');
            Route::get('/distribucion', 'getDistribucion')->name('distribucion');
            Route::get('/comparativa', 'getComparativa')->name('comparativa');
        });

        // Permisos Masivo
        Route::prefix('permisos/masivo')->controller(PermisoMasivoController::class)->group(function () {
            Route::get('/', 'index')->name('solicitudes.permisos.masivo.index');
            Route::post('/', 'storeMasivo')->name('solicitudes.permisos.masivo.store');
            Route::patch('/baja', 'deleteMasivo')->name('solicitudes.permisos.masivo.delete');
            Route::post('/multiple', 'storeMultipleMasivo')->name('solicitudes.permisos.masivo.multiple');
            Route::post('/leer', 'leerArchivoExcel')->name('solicitudes.permisos.masivo.leer');
            Route::get('/plantilla', 'descargarPlantilla')->name('solicitudes.permisos.masivo.plantilla');
            Route::post('/leer-borrado', 'leerArchivoExcelBorrado')->name('solicitudes.permisos.masivo.leer-borrado');
            Route::get('/plantilla-borrado', 'descargarPlantillaBorrado')->name('solicitudes.permisos.masivo.plantilla-borrado');
        });

        Route::prefix('incapacidades/masivo')->group(function () {
            Route::get('/', [IncapacidadMasivoController::class, 'index'])->name('incapacidades.masivo');
            Route::post('/', [IncapacidadMasivoController::class, 'storeMasivo']);
            Route::post('//multiple', [IncapacidadMasivoController::class, 'storeMultipleMasivo']);
            Route::post('/leer-excel', [IncapacidadMasivoController::class, 'leerArchivoExcel']);
            Route::get('/plantilla', [IncapacidadMasivoController::class, 'descargarPlantilla']);
        });

        Route::prefix('geolocalizacion')->name('geolocalizacion.')->controller(GeolocalizacionController::class)->group(function () {
            // Agrupaciones y puntos
            Route::get('/agrupaciones', 'getAgrupaciones')->name('agrupaciones.lista');
            Route::get('/agrupaciones/agrupacion/{id}', 'getAgrupacionById')->name('agrupaciones.show');
            Route::get('/agrupaciones/geo/{id}', 'getPuntoById')->name('puntos.show');
            Route::post('/agrupaciones', 'storePunto')->name('puntos.store');
            Route::patch('/agrupaciones', 'updatePunto')->name('puntos.update');
            Route::patch('/agrupaciones/baja', 'darBajaPunto')->name('puntos.baja');
            // Usuarios - Puntos específicos
            Route::get('/usuarios/buscar', [GeolocalizacionController::class, 'buscarUsuarios'])
                ->name('geolocalizacion.usuarios.buscar');
            Route::get('/usuario/buscar/{id}', 'getUsuarioConfig')->name('usuario.config');
            Route::post('/usuario', 'storeUsuarioPunto')->name('usuario.punto.store');
            Route::patch('/usuario', 'updateUsuarioPunto')->name('usuario.punto.update');
            Route::patch('/usuario/baja', 'darBajaUsuarioPunto')->name('usuario.punto.baja');
            Route::patch('/usuario/acceso', 'toggleAccesoLibre')->name('usuario.acceso');

            // Asignación a usuarios
            Route::patch('/agrupaciones/usuario', 'togglePuntoUsuario')->name('usuario.toggle');

            // Veri permisos
            Route::get('/usuario/permitir_registro', 'permitirRegistro')->name('usuario.permitir_registro');
            Route::post('/usuario/registrar', 'validarUbicacion')->name('usuario.registrar');

            // BITÁCORA
            Route::get('/bitacora', 'getBitacora')->name('bitacora.lista');
            Route::get('/bitacora/amigable', 'getBitacoraAmigable')->name('bitacora.amigable');
            Route::get('/bitacora/exportar', 'exportarBitacora')->name('bitacora.exportar');

            // Reconocimiento facial - Fotografías
            Route::get('/reconocimiento_facial/foto/{id}', [GeolocalizacionController::class, 'getFotoUsuario']);
            Route::post('/reconocimiento_facial/foto/{id}', [GeolocalizacionController::class, 'subirFotoUsuario']);

            // Registro y verificación facial
            Route::post('/reconocimiento_facial/registro', [ReconocimientoFacialController::class, 'registrarRostro']);
            Route::post('/reconocimiento_facial/verificar', [ReconocimientoFacialController::class, 'verificarRostro']);

            // Consulta y eliminación
            Route::get('/reconocimiento_facial/usuario/{id}', [ReconocimientoFacialController::class, 'getUsuarioFacial']);
            Route::get('/reconocimiento-facial/buscar', [ReconocimientoFacialController::class, 'buscarUsuariosFacial'])->name('reconocimiento_facial.buscar');
            Route::delete('/reconocimiento_facial/usuario/{id}', [ReconocimientoFacialController::class, 'eliminarRostro']);
        });
    });

    // Reportes
    Route::prefix('reporteria/registroempleado')->name('reporteria.registroempleado.')->group(function () {
        // Reportes de Registros por Empleado
        Route::get('/registros', [RegistroEmpleadoController::class, 'getRegistros'])->name('registros');
        Route::get('/tiempo_laborado', [RegistroEmpleadoController::class, 'getTiempoLaborado'])->name('tiempo_laborado');
        Route::get('/tiempo_extra', [RegistroEmpleadoController::class, 'getTiempoExtra'])->name('tiempo_extra');
        Route::get('/retardos', [RegistroEmpleadoController::class, 'getRetardos'])->name('retardos');
        Route::get('/faltas', [RegistroEmpleadoController::class, 'getFaltas'])->name('faltas');
        Route::get('/permisos', [RegistroEmpleadoController::class, 'getPermisos'])->name('permisos');
        Route::get('/vacaciones', [RegistroEmpleadoController::class, 'getVacaciones'])->name('vacaciones');
        Route::get('/comedor', [RegistroEmpleadoController::class, 'getComedor'])->name('comedor');
        Route::get('/dias_festivos', [RegistroEmpleadoController::class, 'getDiasFestivos'])->name('dias_festivos');

        // Reportes de Registros Exitosos
        Route::get('/registrosexitsos/usuario', [RegistrosExitososController::class, 'getRegistrosPorUsuario']);
        Route::get('/registrosexitsos', [RegistrosExitososController::class, 'getRegistros']);
        Route::get('/registrosexitsos/agrupaciones', [RegistrosExitososController::class, 'getRegistrosPorAgrupaciones']);
        Route::get('/agrupaciones', [RegistrosExitososController::class, 'getAgrupaciones']);
        Route::get('/diario/puesto', [ReporteDiarioPuestoController::class, 'getReporteDiarioPuesto'])->name('reporteria.diario.puesto');
        Route::get('/diario/turno', [ReporteDiarioTurnoController::class, 'getReporteDiarioTurno'])->name('reporteria.diario.turno');

        // Obtener registros biométricos 
        Route::get('/registro_biometrico/usuario', [RegistroBiometricoController::class, 'getRegistrosPorUsuario']);

        // Obtener tiempo laborado
        Route::get('/tiempolaborado', [ReporteTiempoLaboradoController::class, 'getReporteTiempoLaborado'])->name('tiempolaborado');

        // Obtener prenomina
        Route::get('/prenomina/consultar', [ReportePrenominaController::class, 'consultar']);
    });
});
