// sidebar.js - Versión definitiva

export function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const menuToggle = document.getElementById('menuToggle');

    const sidebarOverlay = document.createElement('div');
    sidebarOverlay.className = 'sidebar-overlay';
    document.body.appendChild(sidebarOverlay);

    if (window.innerWidth > 768) {
        const savedState = localStorage.getItem('sidebarCollapsed');
        if (savedState === 'true') sidebar.classList.add('collapsed');
    }

    function handleSidebarToggle(e) {
        if (e) e.stopPropagation();
        if (window.innerWidth <= 768) {
            sidebar.classList.toggle('mobile-open');
            sidebarOverlay.classList.toggle('active');
        } else {
            sidebar.classList.toggle('collapsed');
            localStorage.setItem('sidebarCollapsed', sidebar.classList.contains('collapsed'));
        }
    }

    if (sidebarToggle) sidebarToggle.addEventListener('click', handleSidebarToggle);
    if (menuToggle) menuToggle.addEventListener('click', handleSidebarToggle);

    sidebarOverlay.addEventListener('click', () => {
        sidebar.classList.remove('mobile-open');
        sidebarOverlay.classList.remove('active');
    });

    // ========== FUNCIÓN PARA CERRAR TODOS LOS SUBMENÚS ==========
    function closeAllSubmenus(exceptMain = null, exceptNested = null) {
        document.querySelectorAll('.nav-item.has-submenu').forEach(item => {
            if (exceptMain !== item) {
                const target = item.dataset.target;
                const submenu = document.getElementById(`submenu-${target}`);
                if (submenu) {
                    submenu.classList.remove('expanded');
                    item.classList.remove('active');
                }
            }
        });

        document.querySelectorAll('.submenu .has-submenu').forEach(item => {
            if (exceptNested !== item) {
                const target = item.dataset.target;
                const submenu = document.getElementById(`submenu-${target}`);
                if (submenu) {
                    submenu.classList.remove('expanded');
                    item.classList.remove('active');
                }
            }
        });
    }

    // ========== MANEJAR SUBMENÚS PRINCIPALES ==========
    document.querySelectorAll('.nav-item.has-submenu').forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation();

            const target = item.dataset.target;
            const submenu = document.getElementById(`submenu-${target}`);
            const isOpen = submenu?.classList.contains('expanded');

            closeAllSubmenus(item, null);

            if (!isOpen) {
                submenu.classList.add('expanded');
                item.classList.add('active');
            }
        });
    });

    // ========== MANEJAR SUBMENÚS ANIDADOS ==========
    document.querySelectorAll('.submenu .has-submenu').forEach(item => {
        const submenuId = `submenu-${item.dataset.target}`;
        const childSubmenu = document.getElementById(submenuId);

        if (childSubmenu) {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                e.preventDefault();

                const isOpen = childSubmenu.classList.contains('expanded');

                const parentSubmenu = item.closest('.submenu');
                if (parentSubmenu) {
                    parentSubmenu.querySelectorAll('.submenu .has-submenu').forEach(other => {
                        if (other !== item) {
                            const otherId = `submenu-${other.dataset.target}`;
                            const otherMenu = document.getElementById(otherId);
                            if (otherMenu) {
                                otherMenu.classList.remove('expanded');
                                other.classList.remove('active');
                            }
                        }
                    });
                }

                if (!isOpen) {
                    childSubmenu.classList.add('expanded');
                    item.classList.add('active');
                } else {
                    childSubmenu.classList.remove('expanded');
                    item.classList.remove('active');
                }
            });
        }
    });

    // ========== MANEJAR CLICS EN ITEMS FINALES ==========
    document.querySelectorAll('.submenu-item').forEach(item => {
        if (!item.classList.contains('has-submenu')) {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                e.preventDefault();

                const section = item.dataset.section;
                const parentSubmenu = item.closest('.submenu');
                let parentNavItem = parentSubmenu?.previousElementSibling;

                // Si el padre es un submenu anidado, buscar el padre principal
                if (!parentNavItem && parentSubmenu?.closest('.submenu')) {
                    const mainSubmenu = parentSubmenu.closest('.submenu');
                    parentNavItem = mainSubmenu?.previousElementSibling;
                }

                let target = parentNavItem?.dataset.target;

                // Mapear target para reportes y configuración
                if (target === 'reportes-asistencia') {
                    target = 'asistencia';
                }
                if (target === 'configuracion-asistencia') {
                    target = 'asistencia';
                }
                if (target === 'proceso-asistencia') {
                    target = 'asistencia';
                }
                if (target === 'cargas-asistencia') {
                    target = 'asistencia';
                }

                console.log('Click en:', section, 'Target padre:', target);

                document.querySelectorAll('.submenu-item').forEach(i => {
                    i.classList.remove('selected');
                });
                item.classList.add('selected');

                // Ocultar TODAS las secciones
                document.querySelectorAll('.content-section').forEach(sec => {
                    sec.classList.remove('active');
                });

                // Mostrar la sección correspondiente según el target
                if (target === 'organizacion') {
                    const seccion = document.getElementById('section-organizacion');
                    if (seccion) seccion.classList.add('active');
                    if (window.initOrganizacion) window.initOrganizacion(section);
                }
                else if (target === 'persona') {
                    const seccion = document.getElementById('section-persona');
                    if (seccion) seccion.classList.add('active');
                    if (window.initPersonaCards) window.initPersonaCards(section);
                }
                else if (target === 'prenomina') {
                    const seccion = document.getElementById('section-prenomina');
                    if (seccion) seccion.classList.add('active');
                    if (window.initPrenomina) window.initPrenomina(section);
                }
                else if (target === 'asistencia') {
                    const seccion = document.getElementById('section-asistencia');
                    if (seccion) seccion.classList.add('active');
                    if (window.initAsistenciaSeccion) window.initAsistenciaSeccion(section);
                }

                // Cambiar título
                const pageTitle = document.getElementById('pageTitle');
                if (pageTitle && parentNavItem) {
                    let parentText = parentNavItem.querySelector('span')?.textContent || target;
                    let itemText = item.textContent.trim();

                    // Función para poner mayúscula a la primera letra
                    const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

                    pageTitle.textContent = `${capitalize(parentText)} - ${capitalize(itemText)}`;
                }

                // Cerrar menú en móvil
                if (window.innerWidth <= 768) {
                    const sidebar = document.getElementById('sidebar');
                    const sidebarOverlay = document.querySelector('.sidebar-overlay');
                    sidebar?.classList.remove('mobile-open');
                    sidebarOverlay?.classList.remove('active');
                }
            });
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            sidebar.classList.remove('mobile-open');
            sidebarOverlay.classList.remove('active');
            const savedState = localStorage.getItem('sidebarCollapsed');
            if (savedState === 'true') sidebar.classList.add('collapsed');
            else sidebar.classList.remove('collapsed');
        } else {
            sidebar.classList.remove('collapsed');
        }
    });
}

window.goBackToOrganizacionGrid = function () {
    const activeSection = document.querySelector('.content-section.active').id;
    if (activeSection === 'section-organizacion') {
        const grid = document.getElementById('organizacion-cards');
        const content = document.getElementById('organizacionContent');
        if (grid && content) {
            grid.style.display = 'grid';
            content.style.display = 'none';
            document.getElementById('organizacionDetailContent').innerHTML = '';
        }
    }
};

window.goBackToAsistenciaGrid = function () {
    const activeSection = document.querySelector('.content-section.active').id;
    if (activeSection === 'section-asistencia') {
        const grid = document.getElementById('asistencia-cards');
        const content = document.getElementById('asistenciaContent');
        if (grid && content) {
            grid.style.display = 'grid';
            content.style.display = 'none';
            document.getElementById('asistenciaDetailContent').innerHTML = '';
        }
    }
};

window.initSidebar = initSidebar;