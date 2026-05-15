// configuracion.js - Módulo de Configuración

const configCards = {
    politicas: [
        { type: 'turnos', title: 'Turnos', icon: 'fa-clock', template: 'turnosTemplate', module: 'initTurnos' },
        { type: 'horarios', title: 'Horarios', icon: 'fa-calendar-alt', template: 'horariosTemplate', module: 'initHorarios' },
        { type: 'permisos', title: 'Permisos', icon: 'fa-file-signature', template: 'permisosTemplate', module: 'initPermisos' },
        { type: 'vacaciones', title: 'Vacaciones', icon: 'fa-suitcase', template: 'vacacionesTemplate', module: 'initVacaciones' }
    ],
    puestos: [
        { type: 'busqueda-puesto', title: 'Búsqueda Puesto', icon: 'fa-search', template: 'busquedaPuestoTemplate', module: 'initPuestos' },
        { type: 'nuevo-puesto', title: 'Nuevo Puesto', icon: 'fa-plus-circle', template: 'nuevoPuestoTemplate', module: 'initNuevoPuesto' }
    ],
    'cargas-masivas': [
        { type: 'agrupaciones-carga', title: 'Agrupaciones', icon: 'fa-object-group', template: 'agrupacionesCargaTemplate', module: 'initCargaAgrupaciones' },
        { type: 'puestos-carga', title: 'Puestos', icon: 'fa-briefcase', template: 'puestosCargaTemplate', module: 'initCargaPuestos' }
    ],
    agrupaciones: [
        { type: 'busqueda-agrupacion', title: 'Búsqueda Agrupación', icon: 'fa-search', template: 'busquedaAgrupacionTemplate', module: 'initBusquedaAgrupacion' },
        { type: 'nueva-agrupacion', title: 'Nueva Agrupación', icon: 'fa-plus', template: 'nuevaAgrupacionTemplate', module: 'initNuevaAgrupacion' }
    ],
    dispositivos: [
        { type: 'ips', title: 'IPS', icon: 'fa-network-wired', template: 'dispositivosTemplate', module: 'initIPs' },
        { type: 'sincronizacion', title: 'Sincronización', icon: 'fa-sync-alt', template: 'sincronizacionTemplate', module: 'initSincronizacion' },
        { type: 'configuracion-dispositivos', title: 'Configuración', icon: 'fa-sliders-h', template: 'configuracionDispositivosTemplate', module: 'initConfiguracionDispositivos' }
    ],
    catalogos: [
        { type: 'conceptos-nomina', title: 'Conceptos de Nómina', icon: 'fa-coins', template: 'conceptosNominaTemplate', module: 'initConceptos' },
        { type: 'tipos-incapacidad', title: 'Tipos de Incapacidad', icon: 'fa-notes-medical', template: 'tiposIncapacidadTemplate', module: 'initAdminIncapacidades' },
        { type: 'dias-festivos', title: 'Días Festivos', icon: 'fa-gift', template: 'diasFestivosTemplate', module: 'initDiasFestivos' }
        /*,
        { type: 'campos', title: 'Campos de Persona', icon: 'fa-user', template: 'camposPersonaTemplate', module: 'initCamposPersona' }
        */
    ],
    geolocalizacion: [
        {
            type: 'puntos-geograficos',
            title: 'Catálogo de Puntos',
            icon: 'fa-map-marked-alt',
            template: 'puntosGeograficosTemplate',
            module: 'initPuntosGeograficos'
        },
        { type: 'puntos-geograficos', title: 'Administradción de Puntos Geográficos', icon: 'fa-map-marker-alt', template: 'asignacionGeolocalizacionTemplate', module: 'initAsignacionGeolocalizacion' },
        {
            type: 'bitacora-login',
            title: 'Bitácora de Intentos',
            icon: 'fa-history',
            template: 'bitacoraLoginTemplate',
            module: 'initBitacoraLogin'
        }
    ],
    'reconocimiento-facial': [
        {
            type: 'registro-facial',
            title: 'Registro de Rostro',
            icon: 'fa-camera',
            template: 'registroFacialTemplate',
            module: 'initRegistroFacial'
        },
        {
            type: 'lista-usuarios',
            title: 'Usuarios Registrados',
            icon: 'fa-users',
            template: 'listaUsuariosFacialTemplate',
            module: 'initListaUsuariosFacial'
        }
    ]
};

export function initConfiguracion(seccionInicial = null) {
    const configGrid = document.getElementById('configuracion-cards');
    const configContent = document.getElementById('configuracionContent');
    const configDetailContent = document.getElementById('configuracionDetailContent');

    if (!configGrid || !configContent || !configDetailContent) {
        setTimeout(() => initConfiguracion(seccionInicial), 300);
        return;
    }

    const renderCards = (cards) => {
        configGrid.innerHTML = '';

        cards.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.className = 'report-card';
            cardElement.dataset.config = card.type;
            cardElement.innerHTML = `<i class="fas ${card.icon}"></i><h4>${card.title}</h4>`;

            cardElement.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();

                configGrid.style.display = 'none';
                configContent.style.display = 'block';

                const template = document.getElementById(card.template);
                if (template) {
                    configDetailContent.innerHTML = template.innerHTML;

                    if (card.module && typeof window[card.module] === 'function') {
                        setTimeout(() => {
                            window[card.module]();
                        }, 300);
                    }
                }
            });

            configGrid.appendChild(cardElement);
        });
    };

    const goBackToConfigGrid = () => {
        configGrid.style.display = 'grid';
        configContent.style.display = 'none';
        configDetailContent.innerHTML = '';

        if (window.currentConfigSection && configCards[window.currentConfigSection]) {
            renderCards(configCards[window.currentConfigSection]);
        }
    };

    configGrid.style.display = 'grid';
    configGrid.innerHTML = '';
    configContent.style.display = 'none';

    window.currentConfigSection = seccionInicial;

    if (seccionInicial && configCards[seccionInicial]) {
        renderCards(configCards[seccionInicial]);
    }

    window.goBackToConfigGrid = goBackToConfigGrid;
}

window.initConfiguracion = initConfiguracion;