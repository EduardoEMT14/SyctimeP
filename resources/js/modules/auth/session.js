// session.js - Manejo de la sesión y contador de tiempo

let sessionInterval = null;
let sessionTime = 0;
let sessionDuration = 0;
let sessionStartTime = 0;
let sessionExpiredModal = null;
let sessionWarningShown = false;

export function initSession() {
    // Obtener datos de sesión desde los meta tags o desde una variable global
    const sessionStart = document.querySelector('meta[name="session-start"]')?.content;
    const sessionExpires = document.querySelector('meta[name="session-expires"]')?.content;

    if (!sessionStart || !sessionExpires) {
        console.warn('No se encontraron datos de sesión en meta tags');
        return;
    }

    sessionStartTime = parseInt(sessionStart);
    sessionDuration = parseInt(sessionExpires);

    // Calcular el tiempo transcurrido
    const currentTime = Math.floor(Date.now() / 1000);
    const elapsedTime = currentTime - sessionStartTime;
    sessionTime = Math.max(0, sessionDuration - elapsedTime);

    // Crear modal de sesión expirada si no existe
    createSessionExpiredModal();

    // Iniciar el contador
    startSessionTimer();

    // Agregar event listeners para actividad del usuario
    document.addEventListener('click', resetSessionTimer);
    document.addEventListener('keypress', resetSessionTimer);
    document.addEventListener('mousemove', resetSessionTimer);
    document.addEventListener('scroll', resetSessionTimer);
}

function createSessionExpiredModal() {
    // Verificar si ya existe
    if (document.getElementById('sessionExpiredModal')) return;

    const modalHTML = `
        <div class="modal" id="sessionExpiredModal">
            <div class="modal-content" style="max-width: 400px;">
                <div class="modal-header">
                    <h3><i class="fas fa-clock" style="color: var(--warning);"></i> Sesión Expirada</h3>
                </div>
                <div class="modal-body">
                    <p>Tu sesión ha expirado por inactividad.</p>
                    <p>Por favor, inicia sesión nuevamente para continuar.</p>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" id="redirectToLogin">
                        <i class="fas fa-sign-in-alt"></i> Ir al Login
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    sessionExpiredModal = document.getElementById('sessionExpiredModal');

    document.getElementById('redirectToLogin')?.addEventListener('click', () => {
        window.location.href = '/login';
    });
}

function startSessionTimer() {
    if (sessionInterval) {
        clearInterval(sessionInterval);
    }

    updateSessionDisplay();

    sessionInterval = setInterval(() => {
        sessionTime--;

        if (sessionTime <= 0) {
            // Sesión expirada
            clearInterval(sessionInterval);
            sessionInterval = null;
            showSessionExpired();
        } else {
            updateSessionDisplay();

            // Mostrar advertencia cuando queden 5 minutos
            if (sessionTime <= 300 && !sessionWarningShown) {
                sessionWarningShown = true;
                showSessionWarning();
            }
        }
    }, 1000);
}

function resetSessionTimer() {
    // refreshSession();
}

function updateSessionDisplay() {
    const sessionTimeElement = document.getElementById('sessionTime');
    if (!sessionTimeElement) return;

    const minutes = Math.floor(sessionTime / 60);
    const seconds = sessionTime % 60;

    if (minutes > 0) {
        sessionTimeElement.textContent = `${minutes} min`;
    } else {
        sessionTimeElement.textContent = `${seconds} seg`;
    }

    // Cambiar color cuando quede poco tiempo
    if (sessionTime <= 300) { // 5 minutos
        sessionTimeElement.style.color = 'var(--warning)';
        sessionTimeElement.style.fontWeight = 'bold';
    } else {
        sessionTimeElement.style.color = '';
        sessionTimeElement.style.fontWeight = '';
    }
}

function showSessionWarning() {
    // Crear toast de advertencia
    const toast = document.createElement('div');
    toast.className = 'session-warning-toast';
    toast.innerHTML = `
        <i class="fas fa-exclamation-triangle" style="color: var(--warning);"></i>
        <span style="color: var(--text-primary);">Tu sesión expirará</span>
        <button class="close-toast"><i class="fas fa-times"></i></button>
    `;

    // Estilos del toast
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--card-bg);
        border-left: 4px solid var(--warning);
        border-radius: 8px;
        padding: 15px 20px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;

    const closeBtn = toast.querySelector('.close-toast');
    closeBtn.style.cssText = `
        background: none;
        border: none;
        color: var(--text-muted);
        cursor: pointer;
        padding: 5px;
        margin-left: 10px;
    `;

    closeBtn.addEventListener('click', () => {
        toast.remove();
    });

    // Auto-cerrar después de 10 segundos
    setTimeout(() => {
        if (toast.parentNode) {
            toast.remove();
        }
    }, 10000);

    document.body.appendChild(toast);

    // Agregar animación
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);
}

function showSessionExpired() {
    if (sessionExpiredModal) {
        sessionExpiredModal.classList.add('show');

        // Opcional: hacer logout en el backend
        fetch('/logout', {
            method: 'GET',
            headers: {
                'X-Requested-With': 'XMLHttpRequest'
            }
        }).finally(() => {
            // El modal ya redirige al hacer clic en el botón
        });
    }
}

function refreshSession() {
    // Hacer una petición al backend para renovar la sesión
    fetch('/api/refresh-session', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
        }
    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Actualizar el tiempo de sesión
                sessionTime = data.expires_in;
                sessionStartTime = Math.floor(Date.now() / 1000);
                sessionWarningShown = false;

                // Actualizar meta tags
                updateSessionMetaTags(sessionStartTime, sessionTime);
            }
        })
        .catch(error => console.error('Error refreshing session:', error));
}

function updateSessionMetaTags(start, expires) {
    let startMeta = document.querySelector('meta[name="session-start"]');
    let expiresMeta = document.querySelector('meta[name="session-expires"]');

    if (!startMeta) {
        startMeta = document.createElement('meta');
        startMeta.name = 'session-start';
        document.head.appendChild(startMeta);
    }

    if (!expiresMeta) {
        expiresMeta = document.createElement('meta');
        expiresMeta.name = 'session-expires';
        document.head.appendChild(expiresMeta);
    }

    startMeta.content = start;
    expiresMeta.content = expires;
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    initSession();
});

// Exportar funciones para uso global si es necesario
window.refreshSession = refreshSession;