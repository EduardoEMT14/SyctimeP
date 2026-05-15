export function initPersonaCards(submenuSection = null) {

    const personasGrid = document.getElementById('personasCards');
    const personaContent = document.getElementById('personaContent');
    const personaDetailContent = document.getElementById('personaDetailContent');

    if (!personasGrid || !personaContent || !personaDetailContent) {
        console.warn('Elementos de persona no encontrados');
        return;
    }

    const personaCardsConfig = {
        'personas': [
            { type: 'nuevo-empleado', title: 'Nuevo Empleado', icon: 'fa-user-plus', template: 'nuevoEmpleadoTemplate', module: 'initNuevoEmpleado' },
            { type: 'empleado-activo', title: 'Empleado Activo', icon: 'fa-user-check', template: 'empleadosActivosTemplate', module: 'initAdministrarEmpleados' },
            { type: 'empleado-baja', title: 'Empleado Baja', icon: 'fa-user-minus', template: 'empleadosBajaTemplate', module: 'initEmpleadosBaja' }
        ],
        'carga-personas': [
            { type: 'empleados-carga', title: 'Empleados', icon: 'fa-users', template: 'empleadosCargaTemplate', module: 'initCargaMasivaEmpleados' },
            { type: 'turnos-carga', title: 'Asignacion Turnos', icon: 'fa-clock', template: 'turnosCargaTemplate', module: 'initCargaTurno' },
            { type: 'cambio-turno-carga', title: 'Cambio de Turno', icon: 'fa-exchange-alt', template: 'cambioTurnoTemplate', module: 'initCargaCambioTurno' }
        ],
        'datos-empleado': [
            //{ type: 'mi-historial', title: 'Mi Historial', icon: 'fa-history', template: 'miHistorialTemplate', module: 'initMiHistorial' },
            //{ type: 'mis-tiempos', title: 'Mis Tiempos', icon: 'fa-stopwatch', template: 'misTiemposTemplate', module: 'initMisTiempos' },
            { type: 'historial-empleados', title: 'Historial de Empleados', icon: 'fa-address-book', template: 'historialEmpleadosTemplate', module: 'initHistorialEmpleados' }
        ]
        /*,
        'solicitudes': [
            { type: 'nueva-solicitud', title: 'Nueva Solicitud', icon: 'fa-plus-circle', template: 'nuevaSolicitudTemplate', module: 'initNuevaSolicitud' },
            { type: 'admin-solicitudes', title: 'Administrar Solicitudes', icon: 'fa-clipboard-list', template: 'administrarSolicitudesTemplate', module: 'initAdminSolicitudes' },
            { type: 'calendario-solicitudes', title: 'Calendario', icon: 'fa-calendar-alt', template: 'calendarioSolicitudesTemplate', module: 'initCalendarioSolicitudes' }
        ]
        */
    };

    const renderCards = (cards) => {
        personasGrid.innerHTML = '';

        cards.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.className = 'report-card';
            cardElement.dataset.persona = card.type;
            cardElement.innerHTML = `<i class="fas ${card.icon}"></i><h4>${card.title}</h4>`;

            cardElement.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();

                personasGrid.style.display = 'none';
                personaContent.style.display = 'block';

                const template = document.getElementById(card.template);
                if (template) {
                    personaDetailContent.innerHTML = template.innerHTML;

                    // Configurar el botón volver (usando el mismo ID que en reportes)
                    setTimeout(() => {
                        const backButton = document.getElementById('backToReportsFromTemplate');
                        if (backButton) {
                            backButton.onclick = (e) => {
                                e.preventDefault();
                                goBackToGrid();
                            };
                        }
                    }, 50);

                    // Inicializar el módulo
                    if (card.module && typeof window[card.module] === 'function') {
                        setTimeout(() => {
                            window[card.module]();
                        }, 100);
                    }
                }
            });

            personasGrid.appendChild(cardElement);
        });
    };

    // Limpiar y mostrar el grid
    personasGrid.style.display = 'grid';
    personasGrid.innerHTML = '';
    personaContent.style.display = 'none';

    // Si hay una subsección específica, mostrar sus cards
    if (submenuSection && personaCardsConfig[submenuSection]) {
        renderCards(personaCardsConfig[submenuSection]);
    } else {
        // Si no, mostrar todas las cards de personas por defecto
        renderCards(personaCardsConfig['personas']);
    }
}

// Función para volver al grid
const goBackToGrid = () => {
    const personasGrid = document.getElementById('personasCards');
    const personaContent = document.getElementById('personaContent');
    const personaDetailContent = document.getElementById('personaDetailContent');

    if (personasGrid && personaContent && personaDetailContent) {
        personasGrid.style.display = 'grid';
        personaContent.style.display = 'none';
        personaDetailContent.innerHTML = '';

        // Si hay una subsección, renderizar sus cards
        if (window.submenuSection && personaCardsConfig[window.submenuSection]) {
            renderCards(personaCardsConfig[window.submenuSection]);
        }
    }
};

window.goBackToPersonaGrid = goBackToGrid;

window.initPersonaCards = initPersonaCards;