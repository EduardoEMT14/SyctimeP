// =============================================
// DASHBOARD.JS - VERSIÓN DEFINITIVA OPTIMIZADA
// =============================================

let isChangingPassword = false;
let refreshInterval = null;
let asistenciaInicializada = false;
let dashboardActual = 'equipo';
let isLoading = false;
let analyticsCargado = false;

// =============================================
// INICIALIZACIÓN PRINCIPAL
// =============================================
export function initApp() {
    console.log('🚀 Inicializando dashboard...');

    setupUserDropdown();
    setupNavigation();
    setupModals();
    setupFullscreen();
    setupAutoRefresh();

    if (typeof window.initElementos === 'function') {
        window.initElementos();
    }

    if (typeof window.initSidebar === 'function') window.initSidebar();
    if (typeof window.initTheme === 'function') window.initTheme();

    setTimeout(() => {
        const inicioBtn = document.querySelector('.nav-item[data-target="inicio"]');
        if (inicioBtn) inicioBtn.click();

        setTimeout(() => {
            const asistenciaTab = document.querySelector('.island-tab[data-dashboard="asistencia"]');
            if (asistenciaTab) asistenciaTab.click();
        }, 300);
    }, 100);
}

// =============================================
// AUTO-REFRESH OPTIMIZADO
// =============================================
export function setupAutoRefresh() {
    if (refreshInterval) clearInterval(refreshInterval);

    refreshInterval = setInterval(() => {
        const activeSection = document.querySelector('.content-section.active');
        if (activeSection && activeSection.id === 'section-inicio' && !isLoading) {
            console.log('🔄 Auto-refresh dashboard...');

            if (dashboardActual === 'asistencia' && typeof window.refreshAsistencia === 'function') {
                window.refreshAsistencia();
            } else if (dashboardActual !== 'asistencia' && typeof window.loadRealDashboardData === 'function') {
                window.loadRealDashboardData(dashboardActual);
            }
        }
    }, 300000);

    window.addEventListener('beforeunload', () => {
        if (refreshInterval) clearInterval(refreshInterval);
    });
}

// =============================================
// SWITCH DASHBOARD - VERSIÓN OPTIMIZADA
// =============================================
window.switchDashboard = async function (tipo) {
    if (isLoading) {
        console.log('⏳ Carga en progreso, esperando...');
        return;
    }

    if (dashboardActual === tipo) {
        console.log(`📌 Ya estás en dashboard: ${tipo}`);
        return;
    }

    console.log(`🔄 Cambiando a dashboard: ${tipo}`);
    isLoading = true;

    try {
        document.querySelectorAll('.island-tab').forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.dashboard === tipo) tab.classList.add('active');
        });

        const personal = document.getElementById('dashboard-personal');
        const equipo = document.getElementById('dashboard-equipo');
        const asistencia = document.getElementById('dashboard-asistencia');

        if (personal) personal.style.display = 'none';
        if (equipo) equipo.style.display = 'none';
        if (asistencia) asistencia.style.display = 'none';

        if (tipo === 'personal') {
            if (personal) personal.style.display = 'block';
            document.getElementById('pageTitle').textContent = 'Mi Dashboard';
            dashboardActual = 'personal';

            // Cargar analytics en background sin bloquear
            setTimeout(() => {
                if (typeof window.loadAnalyticsData === 'function' && !analyticsCargado) {
                    analyticsCargado = true;
                    window.loadAnalyticsData('personal', window.currentPeriodo || 'mes',
                        window.currentFecha || new Date().toISOString().split('T')[0], true, true)
                        .catch(e => console.warn('Analytics personal:', e));
                }
            }, 100);

            // En switchDashboard, cuando cambias a asistencia:
        } else if (tipo === 'asistencia') {
            if (asistencia) {
                asistencia.style.display = 'block';
                document.getElementById('pageTitle').textContent = 'Mi Asistencia';
                dashboardActual = 'asistencia';

                await new Promise(r => setTimeout(r, 50));

                if (!asistenciaInicializada && typeof window.initAsistencia === 'function') {
                    console.log('✅ Inicializando asistencia por primera vez');
                    asistenciaInicializada = true;
                    await window.initAsistencia();
                } else if (typeof window.refreshAsistencia === 'function') {
                    // ✅ Solo una llamada, sin setTimeout extra
                    await window.refreshAsistencia();
                }
            }

        } else {
            if (equipo) equipo.style.display = 'block';
            document.getElementById('pageTitle').textContent = 'Dashboard de Equipo';
            dashboardActual = 'equipo';

            setTimeout(() => {
                if (typeof window.loadAnalyticsData === 'function') {
                    window.loadAnalyticsData('equipo', window.currentPeriodo || 'mes',
                        window.currentFecha || new Date().toISOString().split('T')[0], true, true)
                        .catch(e => console.warn('Analytics equipo:', e));
                }
            }, 100);
        }

    } catch (error) {
        console.error('Error al cambiar dashboard:', error);
        showConnectionError();
    } finally {
        isLoading = false;
    }
};

// =============================================
// REFRESH DASHBOARD
// =============================================
window.refreshDashboard = async function () {
    if (isLoading) return;

    console.log('🔄 Refrescando dashboard...');
    isLoading = true;

    try {
        if (dashboardActual === 'asistencia' && typeof window.refreshAsistencia === 'function') {
            await window.refreshAsistencia();
        } else if (dashboardActual !== 'asistencia' && typeof window.loadRealDashboardData === 'function') {
            await window.loadRealDashboardData(dashboardActual);
        }
        console.log('✅ Dashboard refrescado');
    } catch (error) {
        console.error('Error al refrescar:', error);
        showConnectionError();
    } finally {
        isLoading = false;
    }
};

// =============================================
// SETUP USER DROPDOWN
// =============================================
function setupUserDropdown() {
    const btn = document.getElementById('userDropdownBtn');
    const menu = document.getElementById('dropdownMenu');
    if (!btn || !menu) return;

    const toggleMenu = (show) => {
        menu.style.display = show ? 'block' : 'none';
        menu.classList.toggle('show', show);
    };

    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMenu(menu.style.display !== 'block');
    });

    document.addEventListener('click', () => toggleMenu(false));
    menu.addEventListener('click', (e) => e.stopPropagation());
}

// =============================================
// SETUP NAVIGATION
// =============================================
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const contentSections = document.querySelectorAll('.content-section');
    const pageTitle = document.getElementById('pageTitle');

    const titles = {
        'inicio': 'Inicio',
        'configuracion': 'Configuración',
        'persona': 'Datos Persona',
        'prenomina': 'Pre Nómina',
        'reportes': 'Reportes',
        'cambio-password': 'Cambiar Contraseña',
        'perfil': 'Mi Perfil',
        'notificaciones': 'Notificaciones',
        'configuracion-usuario': 'Configuración de Usuario'
    };

    navItems.forEach(item => {
        if (item.classList.contains('has-submenu')) return;

        item.addEventListener('click', (e) => {
            e.preventDefault();
            const target = item.dataset.target;

            if (target === 'salir') {
                document.getElementById('exitModal')?.classList.add('show');
                return;
            }

            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            document.querySelectorAll('.has-submenu').forEach(sub => sub.classList.remove('active'));
            document.querySelectorAll('.submenu').forEach(sub => {
                sub.classList.remove('expanded', 'show-float');
            });

            contentSections.forEach(section => section.classList.remove('active'));
            window.mostrarSeccion(target);
            pageTitle.textContent = titles[target] || target;
            initModule(target);

            if (window.innerWidth <= 768) closeMobileSidebar();
        });
    });
}

// =============================================
// INIT MODULE
// =============================================
function initModule(target) {
    const modules = {
        'reportes': 'initReportCards',
        'persona': 'initPersonaCards',
        'configuracion': 'initConfiguracion',
        'prenomina': 'initPrenomina',
        'notificaciones': 'initNotificaciones',
        'configuracion-usuario': 'initConfiguracionUsuario',
        'perfil': 'inicializarPerfil'
    };

    const moduleName = modules[target];
    if (moduleName && typeof window[moduleName] === 'function') {
        setTimeout(() => window[moduleName](), 100);
    }
}

// =============================================
// SETUP MODALS
// =============================================
function setupModals() {
    const exitModal = document.getElementById('exitModal');
    if (!exitModal) return;

    const closeModal = () => exitModal.classList.remove('show');

    document.getElementById('cancelExit')?.addEventListener('click', closeModal);
    document.querySelector('.modal-close')?.addEventListener('click', closeModal);

    document.getElementById('confirmExit')?.addEventListener('click', () => {
        window.location.href = '/logout';
    });

    window.addEventListener('click', (e) => {
        if (e.target === exitModal) closeModal();
    });
}

// =============================================
// SETUP FULLSCREEN
// =============================================
function setupFullscreen() {
    const fullscreenBtn = document.getElementById('fullscreenBtn');
    if (!fullscreenBtn) return;

    const updateIcon = () => {
        const icon = document.fullscreenElement ? 'fa-compress' : 'fa-expand';
        fullscreenBtn.innerHTML = `<i class="fas ${icon}"></i>`;
    };

    fullscreenBtn.addEventListener('click', async () => {
        try {
            if (!document.fullscreenElement) {
                await document.documentElement.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
            updateIcon();
        } catch (err) {
            console.warn('Error toggling fullscreen:', err);
        }
    });

    document.addEventListener('fullscreenchange', updateIcon);
}

// =============================================
// CLOSE MOBILE SIDEBAR
// =============================================
function closeMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    const menuToggle = document.getElementById('menuToggle');

    sidebar?.classList.remove('mobile-open');
    overlay?.classList.remove('active');

    if (menuToggle) {
        const icon = menuToggle.querySelector('i');
        if (icon) icon.className = 'fas fa-bars';
    }
}

// =============================================
// MOSTRAR SECCIÓN
// =============================================
window.mostrarSeccion = function (target) {
    if (target === 'cambio-password') {
        if (isChangingPassword) return;
        isChangingPassword = true;
        setTimeout(() => isChangingPassword = false, 2000);
    }

    document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));

    const targetSection = document.getElementById(`section-${target}`);
    if (targetSection) {
        targetSection.classList.add('active');

        const templates = ['perfil', 'notificaciones', 'cambio-password', 'configuracion-usuario'];
        if (templates.includes(target)) {
            const template = document.getElementById(`${target}Template`);
            if (template) {
                targetSection.innerHTML = template.innerHTML;
                setTimeout(() => {
                    if (target === 'perfil' && window.initPerfil) window.initPerfil();
                    if (target === 'cambio-password' && window.ChangePassword) {
                        window.changePasswordInstance = new window.ChangePassword();
                    }
                    if (target === 'notificaciones' && window.initNotificaciones) window.initNotificaciones();
                    if (target === 'configuracion-usuario' && window.initConfiguracionUsuario) window.initConfiguracionUsuario();
                }, 150);
            }
        }
    }

    const pageTitle = document.getElementById('pageTitle');
    if (pageTitle) {
        const titles = {
            'inicio': 'Inicio', 'perfil': 'Mi Perfil', 'notificaciones': 'Notificaciones',
            'configuracion': 'Configuración', 'persona': 'Datos Persona',
            'prenomina': 'Pre Nómina', 'reportes': 'Reportes',
            'cambio-password': 'Cambiar Contraseña', 'configuracion-usuario': 'Configuración de Usuario'
        };
        pageTitle.textContent = titles[target] || target;
    }
};

// =============================================
// UTILIDADES
// =============================================
window.cerrarDropdown = () => {
    const menu = document.getElementById('dropdownMenu');
    if (menu) {
        menu.style.display = 'none';
        menu.classList.remove('show');
    }
};

function showConnectionError() {
    const errorToast = document.createElement('div');
    errorToast.className = 'toast-notification toast-error';
    errorToast.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <span>Error de conexión. Usando datos locales.</span>
        <button onclick="this.parentElement.remove()" style="background: none; border: none; color: white; margin-left: 10px;">×</button>
    `;
    errorToast.style.cssText = `
        position: fixed; bottom: 20px; right: 20px; background: #dc3545; color: white;
        padding: 12px 20px; border-radius: 8px; z-index: 10000;
        display: flex; align-items: center; gap: 10px; cursor: pointer;
    `;
    document.body.appendChild(errorToast);
    setTimeout(() => errorToast.remove(), 5000);
}

async function checkConnection() {
    try {
        const response = await fetch('/api/dashboard/data?tipo=equipo', {
            method: 'HEAD',
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || ''
            }
        });
        return response.ok;
    } catch (error) {
        return false;
    }
}

// =============================================
// EXPORTAR UTILIDADES
// =============================================
window.showConnectionError = showConnectionError;
window.checkConnection = checkConnection;
window.asistenciaInicializada = () => asistenciaInicializada;

// =============================================
// OBSERVER PARA CAMBIOS
// =============================================
let resetPasswordInitialized = false;
const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
            if (document.getElementById('resetPasswordForm') && !resetPasswordInitialized) {
                resetPasswordInitialized = true;
                setTimeout(() => {
                    if (window.ResetPassword) new window.ResetPassword();
                }, 200);
            }
        }
    });
});

const contentArea = document.getElementById('contentArea');
if (contentArea) observer.observe(contentArea, { childList: true, subtree: true });

const originalMostrarSeccion = window.mostrarSeccion;
window.mostrarSeccion = (target) => {
    resetPasswordInitialized = false;
    originalMostrarSeccion(target);
};

// =============================================
// INICIALIZAR
// =============================================
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});