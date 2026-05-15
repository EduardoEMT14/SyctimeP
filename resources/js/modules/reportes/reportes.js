// resources/js/modules/reportes/reportes.js

// ✅ Función global para volver al grid
window.goBackToReportsGrid = () => {
    const reportsGrid = document.getElementById('reportsCards');
    const reportContent = document.getElementById('reportContent');
    const reportDetailContent = document.getElementById('reportDetailContent');

    if (reportsGrid && reportContent && reportDetailContent) {
        reportsGrid.style.display = 'grid';
        reportContent.style.display = 'none';
        reportDetailContent.innerHTML = '';

        // Obtener la sección actual
        let currentSection = window.currentReportSection || 'registros';
        const reportCardsConfig = {
            'registros': [
                { type: 'registros-exitosos', title: 'Registros Exitosos', icon: 'fa-check-circle', template: 'registrosExitososTemplate', module: 'initRegistrosExitosos' },
                { type: 'registros-empleado', title: 'Registros del Empleado', icon: 'fa-user-clock', template: 'registrosEmpleadoTemplate', module: 'initRegistrosEmpleado' },
                { type: 'registros-dia', title: 'Registros del Día', icon: 'fa-calendar-day', template: 'registrosDiaTemplate', module: 'initRegistrosDia' },
                { type: 'preregistros', title: 'Registros del Biométrico', icon: 'fa-fingerprint', template: 'preregistrosTemplate', module: 'initRegistrosBiometrico' }
            ],
            'diarios': [
                { type: 'reporte-diario-puesto', title: 'Reporte Diario Puesto', icon: 'fa-briefcase', template: 'reporteDiarioPuestoTemplate', module: 'initReporteDiarioPuesto' },
                { type: 'reporte-diario-turno', title: 'Reporte Diario Turno', icon: 'fa-clock', template: 'reporteDiarioTurnoTemplate', module: 'initReporteDiarioTurno' },
                { type: 'reporte-tiempo-laborado', title: 'Reporte Tiempo Laborado Diario', icon: 'fa-hourglass-half', template: 'reporteTiempoLaboradoTemplate', module: 'initReporteTiempoLaborado' },
                { type: 'reporte-detallado-vertical', title: 'Reporte Detallado Vertical', icon: 'fa-table', template: 'reporteDetalladoVerticalTemplate', module: 'initReporteVertical' },
                { type: 'reporte-detallado-horizontal', title: 'Reporte Detallado Horizontal', icon: 'fa-th', template: 'reporteHorizontalDetalladoTemplate', module: 'initReporteHorizontalDetallado' }
            ]
        };

        const renderCards = (cards) => {
            reportsGrid.innerHTML = '';
            cards.forEach(card => {
                const cardElement = document.createElement('div');
                cardElement.className = 'report-card';
                cardElement.dataset.report = card.type;
                cardElement.innerHTML = `<i class="fas ${card.icon}"></i><h4>${card.title}</h4>`;

                cardElement.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.currentReportCard = card;
                    loadReportModule(card);
                };
                reportsGrid.appendChild(cardElement);
            });
        };

        if (reportCardsConfig[currentSection]) {
            renderCards(reportCardsConfig[currentSection]);
        } else {
            renderCards(reportCardsConfig['registros']);
        }
    }
};

// ✅ Función para cargar módulo de reporte
window.loadReportModule = (card) => {
    const reportsGrid = document.getElementById('reportsCards');
    const reportContent = document.getElementById('reportContent');
    const reportDetailContent = document.getElementById('reportDetailContent');

    if (reportsGrid && reportContent && reportDetailContent) {
        reportsGrid.style.display = 'none';
        reportContent.style.display = 'block';

        const template = document.getElementById(card.template);
        if (template) {
            reportDetailContent.innerHTML = template.innerHTML;

            if (card.module && typeof window[card.module] === 'function') {
                setTimeout(() => {
                    console.log(`🔄 Inicializando: ${card.module}`);
                    window[card.module]();
                }, 100);
            }
        }
    }
};

export function initReportCards(submenuSection = null) {
    const reportSection = document.getElementById('section-reportes');
    if (!reportSection) return;

    const reportsGrid = document.getElementById('reportsCards');
    const reportContent = document.getElementById('reportContent');
    const reportDetailContent = document.getElementById('reportDetailContent');

    if (!reportsGrid || !reportContent || !reportDetailContent) {
        setTimeout(() => initReportCards(submenuSection), 500);
        return;
    }

    // Guardar sección actual globalmente
    let currentSection = submenuSection;
    if (!currentSection) {
        const activeMenuItem = document.querySelector('.nav-item.active');
        if (activeMenuItem && activeMenuItem.dataset.section) {
            currentSection = activeMenuItem.dataset.section;
        }
        if (!currentSection && activeMenuItem) {
            const parentLi = activeMenuItem.closest('li');
            if (parentLi && parentLi.parentElement && parentLi.parentElement.classList.contains('submenu')) {
                const parentNav = parentLi.closest('.nav-item');
                if (parentNav && parentNav.dataset.section) {
                    currentSection = parentNav.dataset.section;
                }
            }
        }
    }

    window.currentReportSection = currentSection || 'registros';

    const reportCardsConfig = {
        'registros': [
            { type: 'registros-exitosos', title: 'Registros Exitosos', icon: 'fa-check-circle', template: 'registrosExitososTemplate', module: 'initRegistrosExitosos' },
            { type: 'registros-empleado', title: 'Registros del Empleado', icon: 'fa-user-clock', template: 'registrosEmpleadoTemplate', module: 'initRegistrosEmpleado' },
            { type: 'registros-dia', title: 'Registros del Día', icon: 'fa-calendar-day', template: 'registrosDiaTemplate', module: 'initRegistrosDia' },
            { type: 'preregistros', title: 'Registros del Biométrico', icon: 'fa-fingerprint', template: 'preregistrosTemplate', module: 'initRegistrosBiometrico' }
        ],
        'diarios': [
            { type: 'reporte-diario-puesto', title: 'Reporte Diario Puesto', icon: 'fa-briefcase', template: 'reporteDiarioPuestoTemplate', module: 'initReporteDiarioPuesto' },
            { type: 'reporte-diario-turno', title: 'Reporte Diario Turno', icon: 'fa-clock', template: 'reporteDiarioTurnoTemplate', module: 'initReporteDiarioTurno' },
            { type: 'reporte-tiempo-laborado', title: 'Reporte Tiempo Laborado Diario', icon: 'fa-hourglass-half', template: 'reporteTiempoLaboradoTemplate', module: 'initReporteTiempoLaborado' },
            { type: 'reporte-detallado-vertical', title: 'Reporte Detallado Vertical', icon: 'fa-table', template: 'reporteDetalladoVerticalTemplate', module: 'initReporteVertical' },
            { type: 'reporte-detallado-horizontal', title: 'Reporte Detallado Horizontal', icon: 'fa-th', template: 'reporteHorizontalDetalladoTemplate', module: 'initReporteHorizontalDetallado' },
            { type: 'reporte-detallado-comida', title: 'Reporte Detallado de Horario de Comida', icon: 'fa-utensils', template: 'reporteHorarioComidaTemplate', module: 'initReporteComida' }
        ]
    };

    // Función para volver al grid (usando la global)
    const goBackToGrid = () => {
        window.goBackToReportsGrid();
    };

    const renderCards = (cards) => {
        reportsGrid.innerHTML = '';

        cards.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.className = 'report-card';
            cardElement.dataset.report = card.type;
            cardElement.innerHTML = `<i class="fas ${card.icon}"></i><h4>${card.title}</h4>`;

            cardElement.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();

                reportsGrid.style.display = 'none';
                reportContent.style.display = 'block';

                const template = document.getElementById(card.template);
                if (template) {
                    reportDetailContent.innerHTML = template.innerHTML;

                    // ✅ Configurar botón volver usando la función global
                    setTimeout(() => {
                        const backButton = document.getElementById('backToReportsFromTemplate') ||
                            document.getElementById('backToReportsFromVertical');
                        if (backButton) {
                            // Remover eventos anteriores para evitar duplicados
                            const newBackButton = backButton.cloneNode(true);
                            backButton.parentNode.replaceChild(newBackButton, backButton);
                            newBackButton.onclick = (e) => {
                                e.preventDefault();
                                window.goBackToReportsGrid();
                            };
                        }
                    }, 100);

                    if (card.module && typeof window[card.module] === 'function') {
                        setTimeout(() => {
                            console.log(`🔄 Inicializando: ${card.module}`);
                            window[card.module]();
                        }, 150);
                    }
                }
            });

            reportsGrid.appendChild(cardElement);
        });
    };

    // Limpiar y mostrar el grid
    reportsGrid.style.display = 'grid';
    reportsGrid.innerHTML = '';
    reportContent.style.display = 'none';

    if (currentSection && reportCardsConfig[currentSection]) {
        renderCards(reportCardsConfig[currentSection]);
    } else {
        renderCards(reportCardsConfig['registros']);
    }
}

window.initReportCards = initReportCards;