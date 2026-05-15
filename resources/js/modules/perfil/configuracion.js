class ConfiguracionUsuario {
    constructor() {
        this.pagina = 'index';
        this.csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;
        this.container = document.getElementById('section-configuracion-usuario');
        this.formDashboard = document.getElementById('formConfigDashboard');
        this.loadingSpinner = document.getElementById('configLoading');
        this.tabButtons = this.container?.querySelectorAll('.tab-btn');
        this.tabPanes = this.container?.querySelectorAll('.tab-pane');
        this.hayCambiosPendientes = false;
        this.boundGuardar = null;
        this.boundCancelar = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.cargarConfiguracion();
    }

    bindEvents() {
        this.tabButtons?.forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e));
        });

        this.container?.querySelectorAll('.switch input, input[type="checkbox"], select').forEach(input => {
            input.addEventListener('change', () => this.hayCambiosPendientes = true);
        });

        const btnGuardar = this.container?.querySelector('.btn-primary');
        const btnCancelar = this.container?.querySelector('.btn-secondary');

        if (btnGuardar) {
            btnGuardar.removeEventListener('click', this.boundGuardar);
            this.boundGuardar = () => this.guardarConfiguracion();
            btnGuardar.addEventListener('click', this.boundGuardar);
        }

        if (btnCancelar) {
            btnCancelar.removeEventListener('click', this.boundCancelar);
            this.boundCancelar = () => this.cancelarConfiguracion();
            btnCancelar.addEventListener('click', this.boundCancelar);
        }
    }

    switchTab(event) {
        const btn = event.currentTarget;
        const tabId = btn.dataset.tab;

        this.tabButtons?.forEach(b => {
            b.classList.remove('active');
            b.style.borderBottomColor = 'transparent';
            b.style.color = '#6c757d';
        });

        btn.classList.add('active');
        btn.style.borderBottomColor = '#096893';
        btn.style.color = '#096893';

        this.tabPanes?.forEach(pane => {
            pane.style.display = 'none';
            if ((tabId === 'dashboard' && pane.id === 'tab-dashboard-config') ||
                (tabId === 'notificaciones' && pane.id === 'tab-notificaciones-config')) {
                pane.style.display = 'block';
            }
        });
    }

    async cargarConfiguracion() {
        this.mostrarLoading(true);
        await this.cargarConfigDashboard();
        this.mostrarLoading(false);
    }

    async cargarConfigDashboard() {
        try {
            const [catGraficas, confGraficas, catTarjetas, confTarjetas] = await Promise.all([
                fetch(`/api/dashboards/graphic/catalogo/${this.pagina}`, { credentials: 'include' }).then(r => r.ok ? r.json() : []),
                fetch(`/api/dashboards/graphic/usuario/${this.pagina}`, { credentials: 'include' }).then(r => r.ok ? r.json() : []),
                fetch(`/api/dashboards/cards/catalogo/${this.pagina}`, { credentials: 'include' }).then(r => r.ok ? r.json() : []),
                fetch(`/api/dashboards/cards/usuario/${this.pagina}`, { credentials: 'include' }).then(r => r.ok ? r.json() : [])
            ]);

            const graficasConIconos = catGraficas.map(g => ({
                ...g,
                icono: this.obtenerIconoGrafica(g.id)
            }));

            const tarjetasConEstilos = catTarjetas.map(t => ({
                ...t,
                icono: this.obtenerIconoTarjeta(t.id),
                color: this.obtenerColorTarjeta(t.id)
            }));

            this.renderizarGraficas(graficasConIconos, new Set(confGraficas.map(g => g.id)), confGraficas);
            this.renderizarTarjetas(tarjetasConEstilos, new Set(confTarjetas.map(t => t.id)));

        } catch (error) {
            console.error('Error:', error);
        }
    }

    obtenerIconoGrafica(id) {
        const iconos = { 1: 'fa-calendar-check', 2: 'fa-clock', 3: 'fa-exclamation-triangle', 4: 'fa-chart-line', 5: 'fa-user-times', 6: 'fa-check-circle' };
        return iconos[id] || 'fa-chart-pie';
    }

    obtenerIconoTarjeta(id) {
        const iconos = { 1: 'fa-users', 2: 'fa-calendar-check', 3: 'fa-user-times', 4: 'fa-clock', 5: 'fa-check-circle', 6: 'fa-chart-line' };
        return iconos[id] || 'fa-credit-card';
    }

    obtenerColorTarjeta(id) {
        const colores = { 1: '#096893', 2: '#ffc107', 3: '#dc3545', 4: '#17a2b8', 5: '#28a745', 6: '#6610f2' };
        return colores[id] || '#6c757d';
    }

    obtenerColorGrafica(id) {
        const colores = { 1: '#096893', 2: '#dc3545', 3: '#ffc107', 4: '#17a2b8', 5: '#dc3545', 6: '#28a745' };
        return colores[id] || '#6c757d';
    }

    renderizarGraficas(catalogo, idsActivos, configGraficas) {
        const container = document.getElementById('grid-graficas');
        if (!container) return;

        container.innerHTML = '';
        catalogo.forEach(g => {
            const activa = idsActivos.has(g.id);
            const config = configGraficas.find(c => c.id === g.id) || {};
            const colorFondo = this.obtenerColorGrafica(g.id);

            container.innerHTML += `
            <div class="config-card">
                <div class="config-card-header">
                    <div class="config-card-icon" style="background: ${colorFondo};">
                        <i class="fas ${g.icono}"></i>
                    </div>
                    <div class="config-card-title">
                        <h6>${g.descripcion}</h6>
                        <small>Configura la gráfica</small>
                    </div>
                </div>
                
                <div class="config-card-body">
                    <label class="config-label">Tipo de gráfica</label>
                    <select class="form-select config-select" name="tipo_grafica_${g.id}">
                        ${['barras', 'lineas', 'pastel', 'area'].map(t =>
                `<option value="${t}" ${config.tipo === t ? 'selected' : ''}>
                                Gráfica de ${t.charAt(0).toUpperCase() + t.slice(1)}
                            </option>`
            ).join('')}
                    </select>
                    
                    <div class="config-card-footer">
                        <label class="config-checkbox">
                            <input type="checkbox" data-grafica-id="${g.id}" ${activa ? 'checked' : ''}>
                            <span class="checkbox-text">Mostrar en dashboard</span>
                        </label>
                    </div>
                </div>
            </div>
        `;
        });
    }

    renderizarTarjetas(catalogo, idsActivos) {
        const container = document.getElementById('grid-cards');
        if (!container) return;

        container.innerHTML = '';
        catalogo.forEach(t => {
            container.innerHTML += `
            <div class="config-toggle-item">
                <div class="toggle-item-content">
                    <div class="toggle-item-left">
                        <div class="toggle-item-icon" style="background: ${t.color};">
                            <i class="fas ${t.icono}"></i>
                        </div>
                        <span class="toggle-item-text">${t.descripcion}</span>
                    </div>
                    <label class="switch">
                        <input type="checkbox" data-tarjeta-id="${t.id}" ${idsActivos.has(t.id) ? 'checked' : ''}>
                        <span class="slider"></span>
                    </label>
                </div>
            </div>
        `;
        });
    }

    async guardarConfiguracion() {
        // Prevenir múltiples clics
        if (this.guardando) return;
        this.guardando = true;

        this.mostrarLoading(true);

        try {
            const [graficasOk, tarjetasOk] = await Promise.all([
                this.guardarGraficas(),
                this.guardarTarjetas()
            ]);

            if (graficasOk && tarjetasOk) {
                Swal.fire({
                    icon: 'success',
                    title: 'Configuración guardada',
                    text: 'Gráficas y tarjetas actualizadas correctamente',
                    timer: 1500,
                    showConfirmButton: false,
                    position: 'top-end',
                    toast: true
                });
                this.hayCambiosPendientes = false;
            } else {
                const errores = [];
                if (!graficasOk) errores.push('gráficas');
                if (!tarjetasOk) errores.push('tarjetas');

                Swal.fire({
                    icon: 'warning',
                    title: 'Guardado parcial',
                    text: `Error al guardar: ${errores.join(' y ')}`,
                    confirmButtonColor: '#096893'
                });
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Error de conexión al guardar',
                confirmButtonColor: '#096893'
            });
        } finally {
            this.mostrarLoading(false);
            // Resetear después de un tiempo
            setTimeout(() => {
                this.guardando = false;
            }, 2000);
        }
    }

    async guardarGraficas() {
        const graficasActivas = [];
        document.querySelectorAll('[data-grafica-id]:checked').forEach((cb, index) => {
            const id = parseInt(cb.dataset.graficaId);
            graficasActivas.push({
                idGraphic: id,
                orden: index + 1,
                tipo: document.querySelector(`select[name="tipo_grafica_${id}"]`)?.value || 'barras'
            });
        });

        const response = await fetch(`/api/dashboards/graphic/usuario/${this.pagina}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': this.csrfToken
            },
            body: JSON.stringify(graficasActivas)
        });

        return response.ok;
    }

    async guardarTarjetas() {
        const tarjetasActivas = [];
        document.querySelectorAll('[data-tarjeta-id]:checked').forEach((cb, index) => {
            tarjetasActivas.push({
                idCard: parseInt(cb.dataset.tarjetaId),
                orden: index + 1
            });
        });

        const response = await fetch(`/api/dashboards/cards/usuario/${this.pagina}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': this.csrfToken
            },
            body: JSON.stringify(tarjetasActivas)
        });

        return response.ok;
    }

    cancelarConfiguracion() {
        if (this.hayCambiosPendientes && confirm('¿Cancelar cambios no guardados?')) {
            window.mostrarSeccion('inicio');
        } else if (!this.hayCambiosPendientes) {
            window.mostrarSeccion('inicio');
        }
    }

    mostrarLoading(show) {
        if (this.loadingSpinner) this.loadingSpinner.style.display = show ? 'flex' : 'none';
    }
}

// ========== INICIALIZACIÓN UNIFICADA ==========
let initTimeout = null;

function iniciarConfiguracion() {
    // Limpiar timeout anterior si existe
    if (initTimeout) clearTimeout(initTimeout);

    // Pequeño delay para evitar múltiples inicializaciones
    initTimeout = setTimeout(() => {
        const section = document.getElementById('section-configuracion-usuario');
        if (section?.classList.contains('active')) {
            console.log('🔄 Inicializando configuración de usuario');
            // Siempre crear nueva instancia, destruir la anterior
            if (window.configInstance) {
                // Limpiar event listeners si es necesario
                window.configInstance = null;
            }
            window.configInstance = new ConfiguracionUsuario();
        }
    }, 50);
}

// SOLO UNA forma de inicialización: el MutationObserver
const section = document.getElementById('section-configuracion-usuario');
if (section) {
    // Observar cambios en la clase
    new MutationObserver(() => {
        iniciarConfiguracion();
    }).observe(section, { attributes: true, attributeFilter: ['class'] });

    // Verificar estado inicial
    if (section.classList.contains('active')) {
        iniciarConfiguracion();
    }
}

// Función global para guardar
window.guardarConfiguracion = function () {
    if (window.configInstance) {
        window.configInstance.guardarConfiguracion();
    }
};

// Función global para inicializar (por si la llaman desde otro lado)
window.initConfiguracionUsuario = function () {
    iniciarConfiguracion();
    return window.configInstance;
};

export default ConfiguracionUsuario;