// prenomina.js - VERSIÓN QUE SÍ FUNCIONA
const prenominaCards = {
    proceso: [
        { nombre: 'Reproceso', icono: 'fa-undo-alt', template: 'reprocesoTemplate', module: 'initReprocesoWebSocket' },
        { nombre: 'Pre Nómina', icono: 'fa-file-invoice', template: 'prenominaProcesoTemplate', module: 'envioPrenomina' }
    ],
    'carga-prenomina': [
        { nombre: 'Pregistro', icono: 'fa-registered', template: 'pregistroTemplate', module: 'initRegistrosCarga' },
        { nombre: 'Proceso de Nómina', icono: 'fa-cogs', template: 'procesoNominaTemplate', module: 'initReprocesoNomina' },
        { nombre: 'Incapacidades', icono: 'fa-wheelchair', template: 'incapacidadesCargaTemplate', module: 'initIncapacidadesCarga' },
        { nombre: 'Permisos', icono: 'fa-check-circle', template: 'permisosCargaTemplate', module: 'initPermisosCarga' },
        { nombre: 'Vacaciones', icono: 'fa-check-circle', template: 'permisosCargaTemplate', module: 'initPermisosCarga' },
        { nombre: 'Borrado de Permisos', icono: 'fa-trash-alt', template: 'borradoPermisosTemplate', module: 'initBorradoPermisosCarga' }
    ],
    incidencias: [
        { nombre: 'Faltas', icono: 'fa-user-slash', template: 'faltasTemplate', module: 'initFaltas' },
        { nombre: 'Retardos', icono: 'fa-hourglass-half', template: 'retardosTemplate', module: 'initRetardos' },
        { nombre: 'Incapacidades', icono: 'fa-briefcase-medical', template: 'incapacidadesTemplate', module: 'initIncapacidades' },
        { nombre: 'Comedor', icono: 'fa-utensils', template: 'comedorTemplate', module: 'initComedor' },
        { nombre: 'Tiempo Extra', icono: 'fa-clock', template: 'tiempoExtraTemplate', module: 'initTiempoExtra' },
        { nombre: 'Solicitudes', icono: 'fa-tasks', template: 'solicitudesTemplate', module: 'initSolicitudes' },
        { nombre: 'Vacaciones', icono: 'fa-tasks', template: 'solicitudesTemplate', module: 'initSolicitudes' }
    ]
};

// Variable para almacenar el módulo activo
let activeModule = null;

export function initPrenomina(seccionInicial = null) {
    const prenominaGrid = document.getElementById('prenomina-cards');
    const prenominaContent = document.getElementById('prenominaContent');
    const prenominaDetailContent = document.getElementById('prenominaDetailContent');

    if (!prenominaGrid || !prenominaContent || !prenominaDetailContent) {
        setTimeout(() => initPrenomina(seccionInicial), 300);
        return;
    }

    const destroyActiveModule = () => {
        if (activeModule && typeof activeModule.destroy === 'function') {
            activeModule.destroy();
        }
        activeModule = null;
        window.instanciaActual = null;
    };

    const loadModule = (card) => {
        if (activeModule && typeof activeModule.destroy === 'function') {
            activeModule.destroy();
        }
        activeModule = null;

        prenominaGrid.style.display = 'none';
        prenominaContent.style.display = 'block';

        const template = document.getElementById(card.template);
        if (template) {
            prenominaDetailContent.innerHTML = template.innerHTML;
            const titleSpan = document.getElementById('selectedPrenominaTitle');
            if (titleSpan) titleSpan.textContent = card.nombre;

            if (card.module && typeof window[card.module] === 'function') {
                setTimeout(() => {
                    window[card.module]();

                    // ✅ REASIGNAR EVENTOS DESPUÉS DE CARGAR EL MÓDULO
                    setTimeout(() => {
                        if (card.nombre === 'Permisos' && window.permisosCargaInstancia) {
                            window.permisosCargaInstancia.asignarEventosBotones();
                            window.instanciaActual = window.permisosCargaInstancia;
                            activeModule = window.permisosCargaInstancia;
                        }
                        else if (card.nombre === 'Borrado de Permisos' && window.borradoPermisosInstancia) {
                            window.borradoPermisosInstancia.asignarEventosBotones();
                            window.instanciaActual = window.borradoPermisosInstancia;
                            activeModule = window.borradoPermisosInstancia;
                        }
                        else if (card.nombre === 'Incapacidades' && window.incapacidadesCargaInstancia) {
                            window.incapacidadesCargaInstancia.asignarEventosBotones();
                            window.instanciaActual = window.incapacidadesCargaInstancia;
                            activeModule = window.incapacidadesCargaInstancia;
                        }
                        else if (card.nombre === 'Proceso de Nómina' && window.reprocesoNominaInstancia) {
                            if (window.reprocesoNominaInstancia.asignarEventosBotones) {
                                window.reprocesoNominaInstancia.asignarEventosBotones();
                            }
                            window.instanciaActual = window.reprocesoNominaInstancia;
                            activeModule = window.reprocesoNominaInstancia;
                        }
                        else if (card.nombre === 'Pregistro' && window.cargaRegistrosInstancia) {
                            if (window.cargaRegistrosInstancia.asignarEventosBotones) {
                                window.cargaRegistrosInstancia.asignarEventosBotones();
                            }
                            window.instanciaActual = window.cargaRegistrosInstancia;
                            activeModule = window.cargaRegistrosInstancia;
                        }
                        else if (card.nombre === 'Reproceso' && window.reprocesoWeb) {
                            // ✅ LLAMAR A CONFIGURAR EVENTOS PARA REPROCESO
                            if (window.reprocesoWeb.configurarEventos) {
                                window.reprocesoWeb.configurarEventos();
                            }
                            if (window.reprocesoWeb.inicializarTablaPegar) {
                                window.reprocesoWeb.inicializarTablaPegar();
                            }
                            window.instanciaActual = window.reprocesoWeb;
                            activeModule = window.reprocesoWeb;
                        }
                        console.log('Módulo activo:', card.nombre, window.instanciaActual);
                    }, 200);
                }, 100);
            }
        }
    };

    const goBackToPrenominaGrid = () => {
        destroyActiveModule();
        prenominaGrid.style.display = 'grid';
        prenominaContent.style.display = 'none';
        prenominaDetailContent.innerHTML = '';

        if (window.currentPrenominaSection && prenominaCards[window.currentPrenominaSection]) {
            renderCards(prenominaCards[window.currentPrenominaSection]);
        } else {
            renderAllSections();
        }
    };

    const renderCards = (cards) => {
        prenominaGrid.innerHTML = '';
        cards.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.className = 'report-card';
            cardElement.innerHTML = `<i class="fas ${card.icono}"></i><h4>${card.nombre}</h4>`;
            cardElement.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                window.currentCard = card.nombre;
                loadModule(card);
            };
            prenominaGrid.appendChild(cardElement);
        });
    };

    const renderSectionWithTitle = (title, cards) => {
        const sectionDiv = document.createElement('div');
        sectionDiv.className = 'prenomina-section';
        sectionDiv.style.marginBottom = '30px';

        const sectionTitle = document.createElement('h3');
        sectionTitle.className = 'prenomina-section-title';
        sectionTitle.innerHTML = `<i class="fas fa-folder-open"></i> ${title}`;
        sectionTitle.style.cssText = `font-size: 16px; color: var(--primary); margin-bottom: 15px; padding-bottom: 8px; border-bottom: 2px solid var(--primary); display: flex; align-items: center; gap: 8px;`;
        sectionDiv.appendChild(sectionTitle);

        const cardsGrid = document.createElement('div');
        cardsGrid.className = 'reports-grid';
        cardsGrid.style.cssText = `display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px;`;

        cards.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.className = 'report-card';
            cardElement.innerHTML = `<i class="fas ${card.icono}"></i><h4>${card.nombre}</h4>`;
            cardElement.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                window.currentCard = card.nombre;
                loadModule(card);
            };
            cardsGrid.appendChild(cardElement);
        });

        sectionDiv.appendChild(cardsGrid);
        prenominaGrid.appendChild(sectionDiv);
    };

    const renderAllSections = () => {
        prenominaGrid.innerHTML = '';
        renderSectionWithTitle('PROCESO', prenominaCards.proceso);
        renderSectionWithTitle('CARGA PRE NÓMINA', prenominaCards['carga-prenomina']);
        renderSectionWithTitle('INCIDENCIAS', prenominaCards.incidencias);
    };

    prenominaGrid.style.display = 'grid';
    prenominaContent.style.display = 'none';
    window.currentPrenominaSection = seccionInicial;
    window.goBackToPrenominaGrid = goBackToPrenominaGrid;

    if (seccionInicial && prenominaCards[seccionInicial]) {
        renderCards(prenominaCards[seccionInicial]);
    } else {
        renderAllSections();
    }
}

window.initPrenomina = initPrenomina;