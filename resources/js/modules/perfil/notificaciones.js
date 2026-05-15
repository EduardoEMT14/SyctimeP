// ==================== NOTIFICACIONES ====================
function initNotificaciones() {
    setupNotificationFilters();
    setupNotificationItems();
}

function setupNotificationFilters() {
    const filterButtons = document.querySelectorAll('[data-filter]');
    const notificationsList = document.getElementById('notificationsList');
    
    if (!filterButtons.length || !notificationsList) return;

    filterButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const filter = this.dataset.filter;
            
            // Quitar clase active de todos los botones de filtro
            filterButtons.forEach(b => b.classList.remove('active'));
            
            // Agregar clase active al botón clickeado
            this.classList.add('active');
            
            // Filtrar notificaciones
            filtrarNotificaciones(filter);
        });
    });
}

function setupNotificationItems() {
    // Marcar como leída al hacer clic en la notificación (opcional)
    const notificationItems = document.querySelectorAll('.notification-item');
    
    notificationItems.forEach(item => {
        item.addEventListener('click', function(e) {
            // Evitar si se hizo clic en un botón o enlace
            if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A' || e.target.closest('button') || e.target.closest('a')) {
                return;
            }
            
            const notificacionId = this.dataset.id;
            const isUnread = this.classList.contains('unread');
            
            if (isUnread && notificacionId) {
                marcarComoLeida(notificacionId);
            }
        });
    });
}

// Función para filtrar notificaciones (ya existente pero mejorada)
window.filtrarNotificaciones = function(filtro) {
    const notificaciones = document.querySelectorAll('.notification-item');
    const filterButtons = document.querySelectorAll('[data-filter]');
    
    // Actualizar clases activas en los botones
    filterButtons.forEach(btn => {
        if (btn.dataset.filter === filtro) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    notificaciones.forEach(notif => {
        const estado = notif.dataset.estado;
        
        switch(filtro) {
            case 'all':
                notif.style.display = 'block';
                break;
            case 'unread':
                notif.style.display = estado === 'unread' ? 'block' : 'none';
                break;
            case 'read':
                notif.style.display = estado === 'read' ? 'block' : 'none';
                break;
            default:
                notif.style.display = 'block';
        }
    });
    
    // Mostrar mensaje si no hay resultados
    mostrarMensajeSinResultados(filtro);
};

function mostrarMensajeSinResultados(filtro) {
    const container = document.querySelector('.notifications-list');
    const notificacionesVisibles = document.querySelectorAll('.notification-item[style*="display: block"]');
    
    // Eliminar mensaje anterior si existe
    const mensajeAnterior = document.querySelector('.no-results-message');
    if (mensajeAnterior) mensajeAnterior.remove();
    
    if (notificacionesVisibles.length === 0) {
        const mensajes = {
            'all': 'No hay notificaciones',
            'unread': 'No tienes notificaciones sin leer',
            'read': 'No hay notificaciones leídas'
        };
        
        const mensajeDiv = document.createElement('div');
        mensajeDiv.className = 'no-results-message';
        mensajeDiv.innerHTML = `
            <div style="text-align: center; padding: 3rem;">
                <i class="fas fa-bell-slash" style="font-size: 48px; color: #dee2e6;"></i>
                <h3 style="color: #6c757d; margin-top: 1rem;">${mensajes[filtro]}</h3>
                <p style="color: #adb5bd;">Cuando recibas notificaciones, aparecerán aquí</p>
            </div>
        `;
        container.appendChild(mensajeDiv);
    }
}

// Función para marcar como leída
window.marcarComoLeida = function(id) {
    const notificacion = document.querySelector(`.notification-item[data-id="${id}"]`);
    if (!notificacion) return;
    
    // Aquí iría tu llamada AJAX para marcar como leída en el backend
    console.log('Marcando como leída:', id);
    
    // Actualizar UI
    notificacion.classList.remove('unread');
    notificacion.dataset.estado = 'read';
    
    // Eliminar badge "NUEVA" si existe
    const badge = notificacion.querySelector('span[style*="background: #096893"]');
    if (badge) badge.remove();
    
    // Actualizar contadores
    actualizarContadores();
};

// Función para marcar todas como leídas
window.marcarTodasComoLeidas = function() {
    const noLeidas = document.querySelectorAll('.notification-item.unread');
    
    // Aquí iría tu llamada AJAX para marcar todas como leídas
    console.log('Marcando todas como leídas');
    
    noLeidas.forEach(notif => {
        notif.classList.remove('unread');
        notif.dataset.estado = 'read';
        
        // Eliminar badge "NUEVA"
        const badge = notif.querySelector('span[style*="background: #096893"]');
        if (badge) badge.remove();
    });
    
    // Actualizar contadores
    actualizarContadores();
    
    // Si estamos en filtro "unread", actualizar vista
    const filtroActivo = document.querySelector('[data-filter].active')?.dataset.filter;
    if (filtroActivo === 'unread') {
        window.filtrarNotificaciones('unread');
    }
};

function actualizarContadores() {
    const total = document.querySelectorAll('.notification-item').length;
    const noLeidas = document.querySelectorAll('.notification-item.unread').length;
    const leidas = total - noLeidas;
    
    // Actualizar badges
    const totalBadge = document.querySelector('[data-filter="all"] .badge');
    const noLeidasBadge = document.querySelector('[data-filter="unread"] .badge');
    const leidasBadge = document.querySelector('[data-filter="read"] .badge');
    
    if (totalBadge) totalBadge.textContent = total;
    if (noLeidasBadge) noLeidasBadge.textContent = noLeidas;
    if (leidasBadge) leidasBadge.textContent = leidas;
}

// Inicializar cuando se carga la sección
document.addEventListener('DOMContentLoaded', function() {
    // Si la sección de notificaciones está activa al cargar
    if (document.getElementById('section-notificaciones')?.classList.contains('active')) {
        initNotificaciones();
    }
});
