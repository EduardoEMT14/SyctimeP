// asistencia-modulos.js
const configCards = {
    dispositivos: [
        { type: 'ips', title: 'IPS', icon: 'fa-network-wired', template: 'dispositivosTemplate', module: 'initIPs' },
        { type: 'sincronizacion', title: 'Sincronización', icon: 'fa-sync-alt', template: 'sincronizacionTemplate', module: 'initSincronizacion' },
        { type: 'configuracion-dispositivos', title: 'Configuración', icon: 'fa-sliders-h', template: 'configuracionDispositivosTemplate', module: 'initConfiguracionDispositivos' }
    ],
    politicas: [
        { type: 'turnos', title: 'Turnos', icon: 'fa-clock', template: 'turnosTemplate', module: 'initTurnos' },
        { type: 'horarios', title: 'Horarios', icon: 'fa-calendar-alt', template: 'horariosTemplate', module: 'initHorarios' },
        { type: 'permisos', title: 'Permisos', icon: 'fa-file-signature', template: 'permisosTemplate', module: 'initPermisos' },
        { type: 'vacaciones', title: 'Vacaciones', icon: 'fa-suitcase', template: 'vacacionesTemplate', module: 'initVacaciones' }
    ],
    catalogos: [
        { type: 'conceptos-nomina', title: 'Conceptos de Nómina', icon: 'fa-coins', template: 'conceptosNominaTemplate', module: 'initConceptos' },
        { type: 'tipos-incapacidad', title: 'Tipos de Incapacidad', icon: 'fa-notes-medical', template: 'tiposIncapacidadTemplate', module: 'initAdminIncapacidades' },
        { type: 'dias-festivos', title: 'Días Festivos', icon: 'fa-gift', template: 'diasFestivosTemplate', module: 'initDiasFestivos' }
    ],
    geolocalizacion: [
        { type: 'puntos-geograficos', title: 'Catálogo de Puntos por Agrupaciones', icon: 'fa-map-marked-alt', template: 'puntosGeograficosTemplate', module: 'initPuntosGeograficos' },
        { type: 'asignacion-geolocalizacion', title: 'Administración de Puntos Geográficos por Usuarios', icon: 'fa-map-marker-alt', template: 'asignacionGeolocalizacionTemplate', module: 'initAsignacionGeolocalizacion' },
    ],
    'reconocimiento-facial': [
        { type: 'registro-facial', title: 'Registro de Rostro', icon: 'fa-camera', template: 'registroFacialTemplate', module: 'initRegistroFacial' }
    ],
    'carga-masiva-config': [
        { type: 'carga-masiva', title: 'Carga Masiva', icon: 'fa-cloud-upload-alt', template: 'cargaMasivaTemplate', module: 'initCargaMasiva' }
    ],
    registros: [
        { type: 'registros-exitosos', title: 'Registros Exitosos', icon: 'fa-check-circle', template: 'registrosExitososTemplate', module: 'initRegistrosExitosos' },
        { type: 'registros-empleado', title: 'Registros del Empleado', icon: 'fa-user-clock', template: 'registrosEmpleadoTemplate', module: 'initRegistrosEmpleado' },
        { type: 'registros-dia', title: 'Registros del Día', icon: 'fa-calendar-day', template: 'registrosDiaTemplate', module: 'initRegistrosDia' },
        { type: 'preregistros', title: 'Registros del Biométrico', icon: 'fa-fingerprint', template: 'preregistrosTemplate', module: 'initRegistrosBiometrico' },
        { type: 'bitacora-login', title: 'Bitácora de Intentos de Inicio de Sesión', icon: 'fa-history', template: 'bitacoraLoginTemplate', module: 'initBitacoraLogin' },
        { type: 'lista-usuarios', title: 'Usuarios Registrados por Reconocimiento Facial', icon: 'fa-users', template: 'listaUsuariosFacialTemplate', module: 'initListaUsuarios' }
    ],
    diarios: [
        { type: 'reporte-diario-puesto', title: 'Reporte Diario Puesto', icon: 'fa-briefcase', template: 'reporteDiarioPuestoTemplate', module: 'initReporteDiarioPuesto' },
        { type: 'reporte-diario-turno', title: 'Reporte Diario Turno', icon: 'fa-clock', template: 'reporteDiarioTurnoTemplate', module: 'initReporteDiarioTurno' },
        { type: 'reporte-tiempo-laborado', title: 'Reporte Tiempo Laborado Diario', icon: 'fa-hourglass-half', template: 'reporteTiempoLaboradoTemplate', module: 'initReporteTiempoLaborado' },
        { type: 'reporte-detallado-vertical', title: 'Reporte Detallado Vertical', icon: 'fa-table', template: 'reporteDetalladoVerticalTemplate', module: 'initReporteVertical' },
        { type: 'reporte-detallado-horizontal', title: 'Reporte Detallado Horizontal', icon: 'fa-th', template: 'reporteHorizontalDetalladoTemplate', module: 'initReporteHorizontalDetallado' },
        { type: 'reporte-detallado-comida', title: 'Reporte Detallado de Horario de Comida', icon: 'fa-utensils', template: 'reporteHorarioComidaTemplate', module: 'initReporteComida' }
    ],
    incidencias: [
        { type: 'faltas-incidencia', title: 'Faltas', icon: 'fa-user-times', template: 'faltasTemplate', module: 'initFaltas' },
        { type: 'retardos-incidencia', title: 'Retardos', icon: 'fa-history', template: 'retardosTemplate', module: 'initRetardos' },
        { type: 'incapacidades-incidencia', title: 'Incapacidades', icon: 'fa-medkit', template: 'incapacidadesTemplate', module: 'initIncapacidades' },
        { type: 'comedor-incidencia', title: 'Comedor', icon: 'fa-utensils', template: 'comedorTemplate', module: 'initComedor' },
        { type: 'tiempo-extra-incidencia', title: 'Tiempo Extra', icon: 'fa-stopwatch', template: 'tiempoExtraTemplate', module: 'initTiempoExtra' },
        { type: 'solicitudes-incidencia', title: 'Solicitudes', icon: 'fa-file-signature', template: 'solicitudesTemplate', module: 'initSolicitudes' },
        { type: 'vacaciones-incidencia', title: 'Vacaciones', icon: 'fa-umbrella-beach', template: 'vacacionesTemplate', module: 'initVacaciones' }
    ],
    'carga-prenomina': [
        { type: 'pregistro-carga', title: 'Pregistro', icon: 'fa-clipboard-check', template: 'pregistroTemplate', module: 'initRegistrosCarga' },
        { type: 'proceso-nomina-carga', title: 'Proceso de Nómina', icon: 'fa-calculator', template: 'procesoNominaTemplate', module: 'initReprocesoNomina' },
        { type: 'incapacidades-carga-prenomina', title: 'Incapacidades', icon: 'fa-hand-holding-medical', template: 'incapacidadesCargaTemplate', module: 'initIncapacidadesCarga' },
        { type: 'permisos-carga', title: 'Permisos', icon: 'fa-user-check', template: 'permisosCargaTemplate', module: 'initPermisosCarga' },
        { type: 'vacaciones-carga-prenomina', title: 'Vacaciones', icon: 'fa-sun', template: 'vacacionesCargaTemplate', module: 'initVacacionesCarga' },
        { type: 'borrado-permisos-carga', title: 'Borrado de Permisos', icon: 'fa-eraser', template: 'borradoPermisosTemplate', module: 'initBorradoPermisosCarga' }
    ],
    'carga-catalogos': [
        {
            type: 'turnos-carga',
            title: 'Turnos',
            icon: 'fa-clock',
            template: 'turnosCargaMasivaTemplate',
            module: 'initCargaMasivaTurnos'
        },
        {
            type: 'horarios-carga',
            title: 'Horarios',
            icon: 'fa-calendar-alt',
            template: 'horariosCargaMasivaTemplate',
            module: 'initCargaMasivaHorarios'
        },
        {
            type: 'permisos-carga',
            title: 'Permisos',
            icon: 'fa-file-signature',
            template: 'permisosCargaMasivaTemplate',
            module: 'initCargaMasivaPermisos'
        },
        {
            type: 'vacaciones-carga',
            title: 'Vacaciones',
            icon: 'fa-suitcase',
            template: 'vacacionesCargaMasivaTemplate',
            module: 'initCargaMasivaVacaciones'
        }
    ],
};

let currentSubmenuSection = null;

window.initAsistenciaSeccion = function (submenuSection) {
    currentSubmenuSection = submenuSection;

    const asistenciaGrid = document.getElementById('asistencia-cards');
    const asistenciaContent = document.getElementById('asistenciaContent');
    const asistenciaDetailContent = document.getElementById('asistenciaDetailContent');

    if (!asistenciaGrid || !asistenciaContent || !asistenciaDetailContent) {
        setTimeout(() => window.initAsistenciaSeccion(submenuSection), 300);
        return;
    }

    const renderCards = (cards) => {
        asistenciaGrid.innerHTML = '';
        cards.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.className = 'report-card';
            cardElement.innerHTML = `<i class="fas ${card.icon}"></i><h4>${card.title}</h4>`;

            cardElement.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();

                asistenciaGrid.style.display = 'none';
                asistenciaContent.style.display = 'block';

                const template = document.getElementById(card.template);
                if (template) {
                    asistenciaDetailContent.innerHTML = template.innerHTML;

                    setTimeout(() => {
                        const backButton = document.getElementById('backToAsistenciaGrid');
                        if (backButton) {
                            const newBackButton = backButton.cloneNode(true);
                            backButton.parentNode.replaceChild(newBackButton, backButton);
                            newBackButton.onclick = (e) => {
                                e.preventDefault();
                                asistenciaGrid.style.display = 'grid';
                                asistenciaContent.style.display = 'none';
                                asistenciaDetailContent.innerHTML = '';
                                if (configCards[currentSubmenuSection]) {
                                    renderCards(configCards[currentSubmenuSection]);
                                }
                            };
                        }
                    }, 100);

                    if (card.module && typeof window[card.module] === 'function') {
                        setTimeout(() => window[card.module](), 150);
                    }
                }
            });
            asistenciaGrid.appendChild(cardElement);
        });
    };


    asistenciaGrid.style.display = 'grid';
    asistenciaGrid.innerHTML = '';
    asistenciaContent.style.display = 'none';

    if (configCards[submenuSection]) {
        renderCards(configCards[submenuSection]);
    } else {
        asistenciaDetailContent.innerHTML = `<div class="alert alert-info">Módulo "${submenuSection}" en construcción</div>`;
        asistenciaGrid.style.display = 'none';
        asistenciaContent.style.display = 'block';
    }
};

window.initAsistenciaSeccion = initAsistenciaSeccion;