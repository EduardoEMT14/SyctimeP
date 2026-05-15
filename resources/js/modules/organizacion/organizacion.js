// organizacion-modulos.js
const configCards = {
    'razon-social': [
        { type: 'busqueda-razon-social', title: 'Búsqueda Razón Social', icon: 'fa-search', template: 'busquedaRazonSocialTemplate', module: 'initRazonSocialModule' },
        { type: 'nuevo-razon-social', title: 'Nueva Razón Social', icon: 'fa-plus', template: 'nuevoRazonSocialTemplate', module: 'initNuevaRazonSocial' }
    ],
    puestos: [
        { type: 'busqueda-puesto', title: 'Búsqueda Puesto', icon: 'fa-search', template: 'busquedaPuestoTemplate', module: 'initPuestos' },
        { type: 'nuevo-puesto', title: 'Nuevo Puesto', icon: 'fa-plus', template: 'nuevoPuestoTemplate', module: 'initNuevoPuesto' }
    ],
    agrupaciones: [
        { type: 'busqueda-agrupacion', title: 'Búsqueda Agrupación', icon: 'fa-search', template: 'busquedaAgrupacionTemplate', module: 'initBusquedaAgrupacion' },
        { type: 'nueva-agrupacion', title: 'Nueva Agrupación', icon: 'fa-plus', template: 'nuevaAgrupacionTemplate', module: 'initNuevaAgrupacion' }
    ],
    'cargas-masivas': [
        { type: 'razones-sociales-carga', title: 'Razones Sociales', icon: 'fa-city', template: 'razonesSocialesTemplate', module: 'initCargaRazonesSociales' },
        { type: 'puestos-carga', title: 'Puestos', icon: 'fa-user-tie', template: 'puestosCargaTemplate', module: 'initCargaPuestos' },
        { type: 'agrupaciones-carga', title: 'Agrupaciones', icon: 'fa-boxes', template: 'agrupacionesCargaTemplate', module: 'initCargaAgrupaciones' }
    ]
};

export function initOrganizacion(submenuSection = null) {
    const organizacionGrid = document.getElementById('organizacion-cards');
    const organizacionContent = document.getElementById('organizacionContent');
    const organizacionDetailContent = document.getElementById('organizacionDetailContent');

    if (!organizacionGrid || !organizacionContent || !organizacionDetailContent) {
        setTimeout(() => initOrganizacion(submenuSection), 300);
        return;
    }

    const renderCards = (cards) => {
        organizacionGrid.innerHTML = '';
        cards.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.className = 'report-card';
            cardElement.dataset.config = card.type;
            cardElement.innerHTML = `<i class="fas ${card.icon}"></i><h4>${card.title}</h4>`;

            cardElement.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();

                organizacionGrid.style.display = 'none';
                organizacionContent.style.display = 'block';

                const template = document.getElementById(card.template);
                if (template) {
                    organizacionDetailContent.innerHTML = template.innerHTML;

                    setTimeout(() => {
                        const backButton = document.getElementById('backToOrganizacionGrid');
                        if (backButton) {
                            const newBackButton = backButton.cloneNode(true);
                            backButton.parentNode.replaceChild(newBackButton, backButton);
                            newBackButton.onclick = (e) => {
                                e.preventDefault();
                                organizacionGrid.style.display = 'grid';
                                organizacionContent.style.display = 'none';
                                organizacionDetailContent.innerHTML = '';
                                if (submenuSection && configCards[submenuSection]) {
                                    renderCards(configCards[submenuSection]);
                                }
                            };
                        }
                    }, 100);

                    if (card.module && typeof window[card.module] === 'function') {
                        setTimeout(() => window[card.module](), 150);
                    }
                }
            });
            organizacionGrid.appendChild(cardElement);
        });
    };

    organizacionGrid.style.display = 'grid';
    organizacionGrid.innerHTML = '';
    organizacionContent.style.display = 'none';

    if (submenuSection && configCards[submenuSection]) {
        renderCards(configCards[submenuSection]);
    }
}

window.initOrganizacion = initOrganizacion;