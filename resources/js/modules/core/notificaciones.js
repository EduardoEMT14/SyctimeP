// resources/js/notifications.js

class NotificationManager {
    constructor() {
        const existingBtn = document.getElementById('notificationsBtn');
        if (!existingBtn) {
            console.warn('Botón de notificaciones no encontrado');
            return;
        }

        this.elements = {
            btn: existingBtn,
            panel: document.getElementById('notificationsPanel'),
            badge: document.getElementById('notificationBadge'),
            closeBtn: document.getElementById('closeNotifications'),
            markAllReadBtn: document.getElementById('markAllRead'),
            viewAllBtn: document.getElementById('viewAllNotifications'),
            list: document.getElementById('notificationsList'),
            tabs: document.querySelectorAll('.tab-btn')
        };

        this.isOpen = false;
        this.unreadCount = 0;
        this.solicitudes = [];

        if (!this.elements.panel || !this.elements.list) {
            console.warn('Elementos de notificaciones no encontrados');
            return;
        }

        this.init();
    }

    async init() {
        console.log('Inicializando NotificationManager...');
        this.setupEventListeners();
        await this.cargarTodasLasSolicitudes();
        this.startAutoRefresh();
    }

    async cargarTodasLasSolicitudes() {
        try {
            console.log('Cargando todas las solicitudes pendientes...');

            // Cargar permisos pendientes
            const permisosResponse = await fetch('/api/solicitudes/permisos/por_autorizar', {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || ''
                }
            });

            let permisos = [];
            if (permisosResponse.ok) {
                permisos = await permisosResponse.json();
            }

            // Cargar vacaciones pendientes
            const vacacionesResponse = await fetch('/api/solicitudes/vacaciones/por_autorizar', {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || ''
                }
            });

            let vacaciones = [];
            if (vacacionesResponse.ok) {
                vacaciones = await vacacionesResponse.json();
            }

            // Combinar todas las solicitudes
            this.solicitudes = [
                ...this.formatearSolicitudes(permisos, 'PERMISO'),
                ...this.formatearSolicitudes(vacaciones, 'VACACIONES')
            ];

            // Ordenar por fecha
            this.solicitudes.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

            // Renderizar y actualizar badge
            if (this.solicitudes.length > 0) {
                this.renderNotifications();
            } else {
                this.mostrarMensajeSinSolicitudes();
            }

            // ACTUALIZAR BADGE DESPUÉS DE CARGAR
            this.updateBadgeCount();

        } catch (error) {
            console.error('Error cargando solicitudes:', error);
            this.mostrarMensajeSinSolicitudes();
            this.updateBadgeCount(); // También actualizar en caso de error
        }
    }
    formatearSolicitudes(solicitudes, tipo) {
        if (!solicitudes || !Array.isArray(solicitudes)) return [];

        return solicitudes.map(sol => ({
            id: sol.id || sol.idSolicitud,
            tipo: tipo,
            titulo: tipo === 'PERMISO' ? 'Permiso solicitado' : 'Vacaciones solicitadas',
            mensaje: this.generarMensaje(sol, tipo),
            fecha: sol.fechaSolicitud || sol.fecha_solicitud || sol.created_at || new Date().toISOString(),
            nombreEmpleado: sol.nombreEmpleado || sol.nombre || sol.usuario || 'Empleado',
            datos: sol
        }));
    }

    generarMensaje(solicitud, tipo) {
        const nombre = solicitud.nombreEmpleado || solicitud.nombre || solicitud.usuario || 'Empleado';

        if (tipo === 'PERMISO') {
            const fechaDesde = solicitud.fechaDesde ? new Date(solicitud.fechaDesde).toLocaleDateString() : '';
            const fechaHasta = solicitud.fechaHasta ? new Date(solicitud.fechaHasta).toLocaleDateString() : '';
            if (fechaDesde && fechaHasta) {
                return `${nombre} solicita permiso del ${fechaDesde} al ${fechaHasta}`;
            }
            return `${nombre} solicita un permiso`;
        } else {
            const fechaDesde = solicitud.fechaDesde ? new Date(solicitud.fechaDesde).toLocaleDateString() : '';
            const fechaHasta = solicitud.fechaHasta ? new Date(solicitud.fechaHasta).toLocaleDateString() : '';
            if (fechaDesde && fechaHasta) {
                return `${nombre} solicita vacaciones del ${fechaDesde} al ${fechaHasta}`;
            }
            return `${nombre} solicita vacaciones`;
        }
    }

    renderNotifications() {
        if (!this.elements.list) return;

        this.elements.list.innerHTML = '';

        if (!this.solicitudes || this.solicitudes.length === 0) {
            this.mostrarMensajeSinSolicitudes();
            return;
        }

        this.solicitudes.forEach(solicitud => {
            const notification = this.convertirANotificacion(solicitud);
            this.addNotification(notification);
        });
    }

    convertirANotificacion(solicitud) {
        const tipoMap = {
            'PERMISO': { icon: 'fas fa-calendar-alt', color: '#ff9800' },
            'VACACIONES': { icon: 'fas fa-umbrella-beach', color: '#4CAF50' }
        };

        const info = tipoMap[solicitud.tipo] || tipoMap['PERMISO'];

        const fecha = new Date(solicitud.fecha);
        const tiempo = this.formatearTiempo(fecha);

        return {
            id: solicitud.id,
            icon: info.icon,
            iconColor: info.color,
            title: solicitud.titulo,
            message: solicitud.mensaje,
            time: tiempo,
            unread: true,
            tipo: solicitud.tipo,
            solicitud: solicitud.datos
        };
    }

    formatearTiempo(fecha) {
        const ahora = new Date();
        const diffMs = ahora - fecha;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Ahora';
        if (diffMins < 60) return `Hace ${diffMins} min`;
        if (diffHours < 24) return `Hace ${diffHours} hr`;
        if (diffDays === 1) return 'Ayer';
        if (diffDays < 7) return `Hace ${diffDays} días`;
        return fecha.toLocaleDateString();
    }

    mostrarMensajeSinSolicitudes() {
        if (!this.elements.list) return;

        this.elements.list.innerHTML = `
            <div class="empty-notifications" style="text-align: center; padding: 40px 20px;">
                <i class="fas fa-check-circle" style="font-size: 48px; color: #4CAF50; margin-bottom: 15px; display: block;"></i>
                <p style="color: #666; font-size: 14px;">No hay solicitudes pendientes</p>
                <p style="color: #999; font-size: 12px; margin-top: 5px;">Todas las solicitudes han sido procesadas</p>
            </div>
        `;
    }

    addNotification(notification) {
        if (!this.elements.list) return;

        const newItem = document.createElement('div');
        newItem.className = `notification-item ${notification.unread ? 'unread' : ''}`;
        newItem.dataset.id = notification.id;
        newItem.dataset.tipo = notification.tipo;
        newItem.innerHTML = `
            <div class="notification-icon">
                <i class="${notification.icon}" style="color: ${notification.iconColor};"></i>
            </div>
            <div class="notification-content">
                <div class="notification-title">${notification.title}</div>
                <div class="notification-message">${notification.message}</div>
                <div class="notification-time">${notification.time}</div>
            </div>
            <button class="notification-close" title="Eliminar">
                <i class="fas fa-times"></i>
            </button>
        `;

        this.attachNotificationEvents(newItem, notification);

        if (this.elements.list.firstChild) {
            this.elements.list.insertBefore(newItem, this.elements.list.firstChild);
        } else {
            this.elements.list.appendChild(newItem);
        }
    }

    attachNotificationEvents(item, notification) {
        const closeBtn = item.querySelector('.notification-close');

        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.removeNotification(item);
            });
        }

        item.addEventListener('click', (e) => {
            if (!e.target.closest('.notification-close')) {
                this.abrirSolicitud(notification);
            }
        });
    }

    abrirSolicitud(notification) {
        this.markAsReadLocal(notification.id);

        // Abrir la sección de persona y mostrar administrar solicitudes
        if (typeof window.mostrarSeccion === 'function') {
            window.mostrarSeccion('persona');
            setTimeout(() => {
                const adminBtn = document.querySelector('[data-section="solicitudes"]');
                if (adminBtn) {
                    adminBtn.click();
                }
            }, 300);
        }

        this.closePanel();
    }

    markAsReadLocal(id) {
        const item = this.elements.list.querySelector(`.notification-item[data-id="${id}"]`);
        if (item && item.classList.contains('unread')) {
            item.classList.remove('unread');
            this.updateBadgeCount();
        }
    }

    removeNotification(item) {
    item.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => {
        item.remove();
        this.updateBadgeCount(); // Actualizar badge después de eliminar
        
        if (this.elements.list.children.length === 0) {
            this.mostrarMensajeSinSolicitudes();
        }
    }, 280);
}

    updateBadgeCount() {
        // Contar notificaciones no leídas
        if (!this.elements.list) {
            this.unreadCount = 0;
        } else {
            this.unreadCount = this.elements.list.querySelectorAll('.notification-item.unread').length;
        }

        // Actualizar badge visual
        if (this.elements.badge) {
            if (this.unreadCount > 0) {
                this.elements.badge.textContent = this.unreadCount > 9 ? '9+' : this.unreadCount;
                this.elements.badge.style.display = 'flex';
                // Agregar clase para animación
                this.elements.badge.classList.add('pulse');
                setTimeout(() => {
                    this.elements.badge.classList.remove('pulse');
                }, 500);
            } else {
                this.elements.badge.style.display = 'none';
            }
        }

        // También actualizar el badge del dropdown si existe
        const dropdownBadge = document.querySelector('.notification-count');
        if (dropdownBadge) {
            if (this.unreadCount > 0) {
                dropdownBadge.textContent = this.unreadCount;
                dropdownBadge.style.display = 'inline-block';
            } else {
                dropdownBadge.style.display = 'none';
            }
        }

        console.log('Badge actualizado:', this.unreadCount);
    }

    marcarTodasComoLeidas() {
        const unreadItems = this.elements.list.querySelectorAll('.notification-item.unread');
        unreadItems.forEach(item => {
            item.classList.remove('unread');
        });
        this.updateBadgeCount(); // Actualizar badge después de marcar todas como leídas

        // Mostrar mensaje
        if (typeof window.mostrarToast === 'function') {
            window.mostrarToast('Todas las notificaciones marcadas como leídas', 'success');
        }
    }

    verTodas() {
        this.closePanel();
        if (typeof window.mostrarSeccion === 'function') {
            window.mostrarSeccion('persona');
            setTimeout(() => {
                const adminBtn = document.querySelector('[data-section="solicitudes"]');
                if (adminBtn) {
                    adminBtn.click();
                }
            }, 300);
        }
    }

    setupEventListeners() {
        this.elements.btn.addEventListener('click', (e) => this.togglePanel(e));

        if (this.elements.closeBtn) {
            this.elements.closeBtn.addEventListener('click', () => this.closePanel());
        }

        if (this.elements.markAllReadBtn) {
            this.elements.markAllReadBtn.addEventListener('click', () => this.marcarTodasComoLeidas());
        }

        if (this.elements.viewAllBtn) {
            this.elements.viewAllBtn.addEventListener('click', () => this.verTodas());
        }

        this.elements.tabs.forEach(tab => {
            tab.addEventListener('click', (e) => this.switchTab(e));
        });

        document.addEventListener('click', (e) => this.handleClickOutside(e));

        if (this.elements.panel) {
            this.elements.panel.addEventListener('click', (e) => e.stopPropagation());
        }
    }

    togglePanel(e) {
        e.stopPropagation();
        if (this.isOpen) {
            this.closePanel();
        } else {
            this.openPanel();
        }
    }

    openPanel() {
        this.elements.panel.classList.add('show');
        this.isOpen = true;
        this.cargarTodasLasSolicitudes();
    }

    closePanel() {
        this.elements.panel.classList.remove('show');
        this.isOpen = false;
    }

    switchTab(event) {
        const tab = event.currentTarget;
        const tabType = tab.dataset.tab;

        this.elements.tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const items = this.elements.list.querySelectorAll('.notification-item');
        items.forEach(item => {
            if (tabType === 'all') {
                item.style.display = 'flex';
            } else if (tabType === 'unread') {
                item.style.display = item.classList.contains('unread') ? 'flex' : 'none';
            }
        });
    }

    handleClickOutside(e) {
        if (this.isOpen &&
            this.elements.panel &&
            !this.elements.panel.contains(e.target) &&
            !this.elements.btn.contains(e.target)) {
            this.closePanel();
        }
    }

    startAutoRefresh() {
        setInterval(async () => {
            if (!this.isOpen) {
                await this.cargarTodasLasSolicitudes();
            }
        }, 30000);
    }
}

// Inicialización
export function initNotifications() {
    if (window.notificationManager) {
        return window.notificationManager;
    }

    window.notificationManager = new NotificationManager();
    return window.notificationManager;
}

// Auto-inicializar
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        initNotifications();
    });
} else {
    initNotifications();
}