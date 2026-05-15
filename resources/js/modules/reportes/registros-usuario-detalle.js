// resources/js/reportes/registros-usuario-detalle.js

const RegistrosUsuarioDetalle = {
    usuarioId: null,
    usuarioNombre: '',
    fechas: {
        inicio: '',
        fin: ''
    },
    pestanaActiva: 'tiempoLaborado',

    destruirTodo() {
        // Ya no hay DataTables que destruir
    },

    async init(id, nombre, fechaInicio, fechaFin) {

        this.destruirTodo();

        this.usuarioId = id;
        this.usuarioNombre = nombre;
        this.fechas.inicio = fechaInicio;
        this.fechas.fin = fechaFin;

        const tituloUsuario = document.querySelector('#tituloUsuario');
        if (tituloUsuario) tituloUsuario.innerHTML = `Registros de ${this.escapeHtml(nombre)}`;

        const periodoTexto = document.querySelector('#periodoTexto');
        if (periodoTexto) periodoTexto.innerHTML = `${fechaInicio} al ${fechaFin}`;

        const date1Header = document.getElementById('date1Detalle');
        const date2Header = document.getElementById('date2Detalle');
        if (date1Header) date1Header.value = fechaInicio;
        if (date2Header) date2Header.value = fechaFin;

        const container = document.getElementById('reportesContainer');
        if (container) {
            container.innerHTML = this.renderizarContenidoInterno();
            this.configurarEventos();
            await this.cargarTodosReportes();
            this.activarPestana(this.pestanaActiva);
        }
    },

    async recargarTodo() {
        const tabId = this.pestanaActiva;
        await this.recargarTablaEspecifica(tabId);
    },

    async recargarTablaEspecifica(tabId) {
        try {
            const endpoint = this.getEndpointPorTab(tabId);
            const renderFila = this.getRenderFunctionPorTab(tabId);

            if (endpoint && renderFila) {
                // Recargar los datos en el tbody
                await this.cargarDatos(tabId, endpoint, renderFila);
            }
        } catch (error) {
            console.error(`Error recargando tabla ${tabId}:`, error);
        }
    },

    getEndpointPorTab(tabId) {
        const endpoints = {
            tiempoLaborado: '/reporteria/registroempleado/tiempo_laborado',
            registros: '/reporteria/registroempleado/registros',
            faltas: '/reporteria/registroempleado/faltas',
            retardos: '/reporteria/registroempleado/retardos',
            tiempoExtra: '/reporteria/registroempleado/tiempo_extra',
            comedor: '/reporteria/registroempleado/comedor',
            permisos: '/reporteria/registroempleado/permisos',
            diasFestivos: '/reporteria/registroempleado/dias_festivos'
        };
        return endpoints[tabId];
    },

    getRenderFunctionPorTab(tabId) {
        const renders = {
            tiempoLaborado: this.renderizarTiempoLaborado,
            registros: this.renderizarRegistro,
            faltas: this.renderizarFalta,
            retardos: this.renderizarRetardo,
            tiempoExtra: this.renderizarTiempoExtra,
            comedor: this.renderizarComedor,
            permisos: this.renderizarPermiso,
            diasFestivos: this.renderizarDiaFestivo
        };
        return renders[tabId];
    },

    renderizarContenidoInterno() {
        return `
            <div style="background: white; border-radius: 12px; overflow: hidden;">
                <div style="display: flex; flex-wrap: wrap; gap: 6px; padding: 16px 20px 10px 20px; border-bottom: 2px solid #e9ecef;">
                    ${this.renderizarBotonesPestanas()}
                </div>
                <div style="padding: 20px;">
                    ${this.renderizarPaneles()}
                </div>
            </div>
        `;
    },

    renderizarBotonesPestanas() {
        const pestañas = [
            { id: 'tiempoLaborado', icono: 'fa-hourglass-half', texto: 'Tiempo Laborado' },
            { id: 'registros', icono: 'fa-check-circle', texto: 'Registros' },
            { id: 'faltas', icono: 'fa-times-circle', texto: 'Faltas' },
            { id: 'retardos', icono: 'fa-clock', texto: 'Retardos' },
            { id: 'tiempoExtra', icono: 'fa-chart-line', texto: 'Tiempo Extra' },
            { id: 'comedor', icono: 'fa-utensils', texto: 'Comedor' },
            { id: 'permisos', icono: 'fa-file-alt', texto: 'Permisos' },
            { id: 'diasFestivos', icono: 'fa-calendar-alt', texto: 'Días Festivos' }
        ];

        return pestañas.map(p => `
            <button class="tab-btn-detalle" data-tab="${p.id}" style="
                display: inline-flex;
                align-items: center;
                gap: 8px;
                padding: 8px 18px;
                background: ${this.pestanaActiva === p.id ? '#096893' : 'transparent'};
                color: ${this.pestanaActiva === p.id ? 'white' : '#6c757d'};
                border: none;
                border-radius: 30px;
                cursor: pointer;
                font-size: 13px;
                font-weight: 500;
                transition: all 0.3s ease;
            ">
                <i class="fas ${p.icono}"></i> ${p.texto}
            </button>
        `).join('');
    },

    renderizarPaneles() {
        const paneles = [
            { id: 'tiempoLaborado', columnas: ['FECHA', 'TIEMPO LABORADO', 'COMENTARIOS'] },
            { id: 'registros', columnas: ['FECHA', 'ENTRADA', 'SALIDA', 'COMENTARIOS'] },
            { id: 'faltas', columnas: ['FECHA', 'JUSTIFICACIÓN', 'ACCIÓN'] },
            { id: 'retardos', columnas: ['FECHA', 'HORA ENTRADA', 'TIEMPO RETARDO', 'JUSTIFICACIÓN', 'ACCIÓN'] },
            { id: 'tiempoExtra', columnas: ['FECHA', 'TIEMPO EXTRA', 'HORAS EXTRAS', 'DOBLES', 'TRIPLES', 'ESTADO'] },
            { id: 'comedor', columnas: ['FECHA', 'ENTRADA', 'SALIDA', 'ESTATUS'] },
            { id: 'permisos', columnas: ['TIPO PERMISO', 'FECHA DESDE', 'FECHA HASTA', 'DÍAS SOLICITADOS', 'ESTADO'] },
            { id: 'diasFestivos', columnas: ['FECHA', 'DESCRIPCIÓN'] }
        ];

        return paneles.map(panel => `
            <div class="tab-pane-detalle" id="tab-${panel.id}" style="display: ${this.pestanaActiva === panel.id ? 'block' : 'none'};">
                <div style="background: linear-gradient(90deg, #096893, transparent); padding: 10px 16px; border-radius: 8px; margin-bottom: 16px;">
                    <i class="fas ${this.getIconoPorTab(panel.id)}" style="color: white;"></i>
                    <span style="color: white; font-weight: 600; margin-left: 10px;">${panel.id.toUpperCase().replace(/([A-Z])/g, ' $1').trim()}</span>
                </div>
                <div style="overflow-x: auto;">
                    <table class="config-table" id="tabla-detalles-usuario-${panel.id}" style="width: 100%;">
                        <thead>
                            <tr>${panel.columnas.map(col => `<th style="padding: 12px; background: #f8f9fa; font-size: 12px;">${col}</th>`).join('')}</tr>
                        </thead>
                        <tbody id="tbody-${panel.id}">
                            <tr><td colspan="${panel.columnas.length}" class="text-center py-4">Cargando...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `).join('');
    },

    getIconoPorTab(tabId) {
        const iconos = {
            tiempoLaborado: 'fa-hourglass-half',
            registros: 'fa-check-circle',
            faltas: 'fa-times-circle',
            retardos: 'fa-clock',
            tiempoExtra: 'fa-chart-line',
            comedor: 'fa-utensils',
            permisos: 'fa-file-alt',
            diasFestivos: 'fa-calendar-alt'
        };
        return iconos[tabId] || 'fa-table';
    },

    configurarEventos() {
        const btnBuscar = document.getElementById('btnBuscarDetalle');
        if (btnBuscar) {
            btnBuscar.onclick = () => this.aplicarFiltros();
        }

        const btnVolver = document.getElementById('backToRegistrosUsuarios');
        if (btnVolver) {
            btnVolver.onclick = () => {
                this.volverATablaUsuarios();
            };
        }

        document.addEventListener('click', async (e) => {
            const btnJustificar = e.target.closest('.btn-justificar');
            if (btnJustificar) {
                e.preventDefault();
                const id = btnJustificar.dataset.id;
                const nombre = btnJustificar.dataset.nombre;
                const fecha = btnJustificar.dataset.fecha;

                if (id && nombre && fecha) {
                    await window.justificarFaltaDetalle(id, nombre, fecha);
                    // Recargar SOLO la tabla de faltas
                    await this.recargarTablaEspecifica('faltas');
                }
            }
        });

        document.addEventListener('click', async (e) => {
            const btnJustificar = e.target.closest('.btn-justificar-retardo');
            if (btnJustificar) {
                e.preventDefault();
                const id = btnJustificar.dataset.id;
                const nombre = btnJustificar.dataset.nombre;
                const fecha = btnJustificar.dataset.fecha;

                if (id && nombre && fecha) {
                    await window.justificarRetardoDetalle(id, nombre, fecha);
                    // Recargar SOLO la tabla de retardos
                    await this.recargarTablaEspecifica('retardos');
                }
            }
        });

        document.addEventListener('click', (e) => {
            const tabBtn = e.target.closest('.tab-btn-detalle');
            if (tabBtn && tabBtn.dataset.tab) {
                this.activarPestana(tabBtn.dataset.tab);
            }
        });
    },

    volverATablaUsuarios() {
        const usuariosTemplate = document.getElementById('registrosEmpleadoTemplate');
        const reportContent = document.getElementById('reportContent');
        const reportDetailContent = document.getElementById('reportDetailContent');

        if (usuariosTemplate && reportContent && reportDetailContent) {
            reportDetailContent.innerHTML = usuariosTemplate.innerHTML;
            reportContent.style.display = 'block';

            const reportsGrid = document.getElementById('reportsCards');
            if (reportsGrid) {
                reportsGrid.style.display = 'none';
            }

            setTimeout(() => {
                if (typeof window.initRegistrosEmpleado === 'function') {
                    window.initRegistrosEmpleado();
                }
            }, 100);
        }
    },

    async aplicarFiltros() {
        // Actualizar las fechas desde los inputs
        const date1 = document.getElementById('date1Detalle');
        const date2 = document.getElementById('date2Detalle');

        if (date1) this.fechas.inicio = date1.value;
        if (date2) this.fechas.fin = date2.value;

        const periodo = document.getElementById('periodoTexto');
        if (periodo) periodo.innerHTML = `${this.fechas.inicio} al ${this.fechas.fin}`;

        // Recargar TODAS las tablas con los nuevos filtros
        await this.cargarTodosReportes();

        // Mostrar mensaje de éxito (opcional)
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                icon: 'success',
                title: 'Filtros aplicados',
                text: 'Los datos han sido actualizados con las nuevas fechas',
                timer: 1500,
                showConfirmButton: false
            });
        }
    },

    async activarPestana(tabId) {
        this.pestanaActiva = tabId;

        // Actualizar estilos de botones
        document.querySelectorAll('.tab-btn-detalle').forEach(btn => {
            if (btn.dataset.tab === tabId) {
                btn.style.background = '#096893';
                btn.style.color = 'white';
            } else {
                btn.style.background = 'transparent';
                btn.style.color = '#6c757d';
            }
        });

        // Mostrar panel seleccionado
        document.querySelectorAll('.tab-pane-detalle').forEach(pane => {
            pane.style.display = 'none';
            if (pane.id === `tab-${tabId}`) {
                pane.style.display = 'block';
            }
        });

        // RECARGAR LA TABLA ACTIVA CON LOS FILTROS ACTUALES
        // Esto asegura que al cambiar de pestaña, se carguen los datos más recientes
        const endpoint = this.getEndpointPorTab(tabId);
        const renderFila = this.getRenderFunctionPorTab(tabId);

        if (endpoint && renderFila) {
            // Mostrar indicador de carga en la tabla
            const tbody = document.getElementById(`tbody-${tabId}`);
            if (tbody) {
                const colspan = tbody.closest('table')?.querySelector('thead tr')?.cells.length || 3;
                tbody.innerHTML = `<tr><td colspan="${colspan}" class="text-center py-4">
                    <i class="fas fa-spinner fa-spin"></i> Cargando datos...
                </td></tr>`;
            }

            // Cargar los datos actualizados
            await this.cargarDatos(tabId, endpoint, renderFila);
        }
    },

    async cargarTodosReportes() {
        // Cargar todas las tablas en paralelo, pero sin mostrar todas
        // Solo cargamos en segundo plano para que cuando se cambie de pestaña ya estén listas
        const promesas = [
            this.cargarDatos('tiempoLaborado', '/reporteria/registroempleado/tiempo_laborado', this.renderizarTiempoLaborado, true),
            this.cargarDatos('registros', '/reporteria/registroempleado/registros', this.renderizarRegistro, true),
            this.cargarDatos('faltas', '/reporteria/registroempleado/faltas', this.renderizarFalta, true),
            this.cargarDatos('retardos', '/reporteria/registroempleado/retardos', this.renderizarRetardo, true),
            this.cargarDatos('tiempoExtra', '/reporteria/registroempleado/tiempo_extra', this.renderizarTiempoExtra, true),
            this.cargarDatos('comedor', '/reporteria/registroempleado/comedor', this.renderizarComedor, true),
            this.cargarDatos('permisos', '/reporteria/registroempleado/permisos', this.renderizarPermiso, true),
            this.cargarDatos('diasFestivos', '/reporteria/registroempleado/dias_festivos', this.renderizarDiaFestivo, true)
        ];

        await Promise.all(promesas);
    },

    async cargarDatos(tabId, endpoint, renderFila, enSegundoPlano = false) {
        const tbody = document.getElementById(`tbody-${tabId}`);
        if (!tbody) return;

        // Si no es en segundo plano y es la pestaña activa, mostrar loading
        if (!enSegundoPlano && this.pestanaActiva === tabId) {
            const colspan = tbody.closest('table')?.querySelector('thead tr')?.cells.length || 3;
            tbody.innerHTML = `<tr><td colspan="${colspan}" class="text-center py-4">
                <i class="fas fa-spinner fa-spin"></i> Cargando datos...
            </td></tr>`;
        }

        try {
            const params = new URLSearchParams({
                inicio: this.fechas.inicio,
                fin: this.fechas.fin,
                idUsuario: this.usuarioId,
                page: 0,
                size: 1000
            });

            const response = await fetch(`${endpoint}?${params.toString()}`, {
                headers: { 'Accept': 'application/json' }
            });

            const data = await response.json();
            const datos = data.data || [];

            // Limpiar tbody
            tbody.innerHTML = '';

            if (datos.length === 0) {
                const colspan = tbody.closest('table')?.querySelector('thead tr')?.cells.length || 3;
                tbody.innerHTML = `<tr><td colspan="${colspan}" class="text-center py-4">
                    <i class="fas fa-info-circle"></i> No hay registros disponibles para el período seleccionado
                </td></tr>`;
                return;
            }

            // Agregar filas
            datos.forEach(item => {
                const row = renderFila.call(this, item);
                tbody.insertAdjacentHTML('beforeend', row);
            });

        } catch (error) {
            console.error(`Error cargando ${tabId}:`, error);
            const colspan = tbody.closest('table')?.querySelector('thead tr')?.cells.length || 3;
            tbody.innerHTML = `<tr><td colspan="${colspan}" class="text-center text-danger py-4">
                <i class="fas fa-exclamation-triangle"></i> Error al cargar datos: ${error.message}
            </td></tr>`;
        }
    },

    // Los métodos de renderizado se mantienen igual
    renderizarTiempoLaborado(item) {
        const tiempo = item.tiempoLaborado ? item.tiempoLaborado.substring(0, 8) : '--:--:--';
        return `<tr>
            <td class="text-center" style="padding: 10px;">${item.fecha || ''}</td>
            <td class="text-center fw-bold" style="padding: 10px;">${tiempo}</td>
            <td style="padding: 10px;">${this.escapeHtml(item.comentarios || '')}</td>
        </tr>`;
    },

    renderizarRegistro(item) {
        const entrada = this.formatearHora(item.entrada);
        const salida = this.formatearHora(item.salida);
        return `<tr>
            <td class="text-center" style="padding: 10px;">${item.fecha || ''}</td>
            <td class="text-center" style="padding: 10px;">${entrada}</td>
            <td class="text-center" style="padding: 10px;">${salida}</td>
            <td style="padding: 10px;">${this.escapeHtml(item.comentarios || '')}</td>
        </tr>`;
    },

    renderizarFalta(item) {
        const justificacion = item.justificacion || 'Falta';
        const estaJustificada = justificacion === 'Justificado' || justificacion === 'Justificada' || justificacion === 'Falta Justificada';

        let badgeClass = '';
        let badgeText = '';
        let badgeIcon = '';

        if (estaJustificada) {
            badgeClass = 'badge-justificada';
            badgeText = '✓ Justificada';
            badgeIcon = '<i class="fas fa-check-circle"></i> ';
        } else {
            badgeClass = 'badge-no-justificada';
            badgeText = '✗ Sin Justificar';
            badgeIcon = '<i class="fas fa-exclamation-triangle"></i> ';
        }

        return `
            <tr>
                <td class="text-center" style="padding: 10px;">${item.fecha || ''}</td>
                <td class="text-center" style="padding: 10px;">
                    <span class="${badgeClass}">
                        ${badgeIcon} ${badgeText}
                    </span>
                </td>
                <td class="text-center" style="padding: 10px;">
                    ${!estaJustificada ? `
                        <button class="btn-justificar" 
                                data-id="${item.idFalta || item.id}" 
                                data-nombre="${this.escapeHtml(this.usuarioNombre)}" 
                                data-fecha="${item.fecha}"
                                style="background: #ffc107; border: none; border-radius: 20px; padding: 5px 15px; color: #333; cursor: pointer; font-size: 12px; transition: all 0.3s;">
                            <i class="fas fa-gavel"></i> Justificar
                        </button>
                    ` : `
                        <span style="display: inline-block; padding: 5px 12px; border-radius: 20px; background: #d4edda; color: #155724; font-size: 12px;">
                            <i class="fas fa-check-double"></i> Completado
                        </span>
                    `}
                </td>
            </tr>
        `;
    },

    renderizarRetardo(item) {
        const justificacion = item.justificacion || 'Sin Justificar';
        const estaJustificada = justificacion === 'Justificado' || justificacion === 'Justificada' || justificacion === 'Retardo Justificado';

        let badgeClass = '';
        let badgeText = '';
        let badgeIcon = '';

        if (estaJustificada) {
            badgeClass = 'badge-justificada';
            badgeText = '✓ Justificado';
            badgeIcon = '<i class="fas fa-check-circle"></i> ';
        } else {
            badgeClass = 'badge-no-justificada';
            badgeText = '✗ Sin Justificar';
            badgeIcon = '<i class="fas fa-clock"></i> ';
        }

        const tiempoRetardo = item.tiempoRetardo ? item.tiempoRetardo.substring(0, 8) : '--:--:--';

        return `
            <tr>
                <td class="text-center" style="padding: 10px;">${item.fecha || ''}</td>
                <td class="text-center" style="padding: 10px;">${this.formatearHora(item.horaEntrada)}</td>
                <td class="text-center" style="padding: 10px; color: #e67e22; font-weight: bold;">${tiempoRetardo}</td>
                <td class="text-center" style="padding: 10px;">
                    <span class="${badgeClass}">
                        ${badgeIcon} ${badgeText}
                    </span>
                </td>
                <td class="text-center" style="padding: 10px;">
                    ${!estaJustificada ? `
                        <button class="btn-justificar-retardo" 
                                data-id="${item.idRetardo || item.id}" 
                                data-nombre="${this.escapeHtml(this.usuarioNombre)}" 
                                data-fecha="${item.fecha}"
                                style="background: #ffc107; border: none; border-radius: 20px; padding: 5px 15px; color: #333; cursor: pointer; font-size: 12px; transition: all 0.3s;">
                            <i class="fas fa-gavel"></i> Justificar
                        </button>
                    ` : `
                        <span style="display: inline-block; padding: 5px 12px; border-radius: 20px; background: #d4edda; color: #155724; font-size: 12px;">
                            <i class="fas fa-check-double"></i> Justificado
                        </span>
                    `}
                </td>
            </tr>
        `;
    },

    renderizarTiempoExtra(item) {
        const estado = item.textoEstado || '';
        let badgeColor = '#6c757d';
        let textColor = 'white';
        if (estado === 'AUTORIZADA') { badgeColor = '#d4edda'; textColor = '#155724'; }
        else if (estado === 'PENDIENTE') { badgeColor = '#fff3cd'; textColor = '#856404'; }
        else if (estado === 'RECHAZADA') { badgeColor = '#f8d7da'; textColor = '#721c24'; }

        const tiempoExtra = item.tiempoExtra ? item.tiempoExtra.substring(0, 8) : '--:--:--';
        return `<tr>
            <td class="text-center" style="padding: 10px;">${item.fecha || ''}</td>
            <td class="text-center" style="padding: 10px;">${tiempoExtra}</td>
            <td class="text-center" style="padding: 10px;">${item.horasExtras || 0}</td>
            <td class="text-center" style="padding: 10px;">${item.doble || 0}</td>
            <td class="text-center" style="padding: 10px;">${item.triple || 0}</td>
            <td class="text-center" style="padding: 10px;">
                <span style="display: inline-block; padding: 4px 12px; border-radius: 30px; background: ${badgeColor}; color: ${textColor}; font-size: 12px;">${this.escapeHtml(estado)}</span>
            </td>
        </tr>`;
    },

    renderizarComedor(item) {
        let estatus = 'A TIEMPO';
        let badgeColor = '#d4edda';
        let textColor = '#155724';
        if (item.texto && item.texto.includes('FUERA DE TIEMPO')) {
            estatus = 'FUERA DE TIEMPO';
            badgeColor = '#f8d7da';
            textColor = '#721c24';
        }
        return `<tr>
            <td class="text-center" style="padding: 10px;">${item.fecha || ''}</td>
            <td class="text-center" style="padding: 10px;">${this.formatearHora(item.entrada)}</td>
            <td class="text-center" style="padding: 10px;">${this.formatearHora(item.salida)}</td>
            <td class="text-center" style="padding: 10px;">
                <span style="display: inline-block; padding: 4px 12px; border-radius: 30px; background: ${badgeColor}; color: ${textColor}; font-size: 12px;">${estatus}</span>
            </td>
        </tr>`;
    },

    renderizarPermiso(item) {
        const estado = item.estatusTexto || '';
        let badgeColor = '#6c757d';
        let textColor = 'white';
        if (estado === 'AUTORIZADA') { badgeColor = '#d4edda'; textColor = '#155724'; }
        else if (estado === 'PENDIENTE') { badgeColor = '#fff3cd'; textColor = '#856404'; }
        else if (estado === 'RECHAZADA') { badgeColor = '#f8d7da'; textColor = '#721c24'; }

        return `<tr>
            <td style="padding: 10px;">${this.escapeHtml(item.nombrePermiso || '')}</td>
            <td class="text-center" style="padding: 10px;">${item.fechaInicio || ''}</td>
            <td class="text-center" style="padding: 10px;">${item.fechaFin || ''}</td>
            <td class="text-center" style="padding: 10px;">${item.cantidad || 0}</td>
            <td class="text-center" style="padding: 10px;">
                <span style="display: inline-block; padding: 4px 12px; border-radius: 30px; background: ${badgeColor}; color: ${textColor}; font-size: 12px;">${this.escapeHtml(estado)}</span>
            </td>
        </tr>`;
    },

    renderizarDiaFestivo(item) {
        return `<tr>
            <td class="text-center" style="padding: 10px;">${item.fecha || ''}</td>
            <td style="padding: 10px;">${this.escapeHtml(item.diaFestivo || '')}</td>
        </tr>`;
    },

    formatearFechaInput(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },

    formatearHora(hora) {
        if (!hora) return '--:--';
        return hora.substring(0, 5);
    },

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};


window.initRegistrosUsuarioDetalle = function (id, nombre, fechaInicio, fechaFin) {
    RegistrosUsuarioDetalle.init(id, nombre, fechaInicio, fechaFin);
};

function escapeHtmlString(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function (m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

window.justificarFaltaDetalle = async function (idFalta, nombre, fecha) {
    const result = await Swal.fire({
        title: '<i class="fas fa-file-signature"></i> Justificar Falta',
        html: `
            <div class="justificacion-modal">
                <div class="info-usuario">
                    <div class="info-row">
                        <div class="info-label">
                            <i class="fas fa-user"></i> Usuario:
                        </div>
                        <div class="info-value">
                            <strong>${escapeHtmlString(nombre)}</strong>
                        </div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">
                            <i class="fas fa-calendar-alt"></i> Fecha:
                        </div>
                        <div class="info-value">
                            <span class="fecha-badge">${fecha}</span>
                        </div>
                    </div>
                </div>
                <div class="form-group-justificacion">
                    <label for="justificacion-text"><i class="fas fa-comment-dots"></i> Motivo de justificación:</label>
                    <textarea id="justificacion-text" class="justificacion-textarea" rows="5" placeholder="Describa detalladamente el motivo de la justificación..."></textarea>
                </div>
            </div>
        `,
        showCancelButton: true,
        confirmButtonText: '<i class="fas fa-check-circle"></i> Justificar Falta',
        cancelButtonText: '<i class="fas fa-times"></i> Cancelar',
        confirmButtonColor: '#28a745',
        cancelButtonColor: '#6c757d',
        backdrop: true,
        allowOutsideClick: false,
        allowEscapeKey: true,
        width: '550px',
        preConfirm: () => {
            const justificacion = document.getElementById('justificacion-text').value.trim();
            if (!justificacion) {
                Swal.showValidationMessage('La justificación es requerida');
                return false;
            }
            return justificacion;
        }
    });

    if (result.isConfirmed && result.value) {
        try {
            const response = await fetch('/api/prenomina/faltas/justificacion', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id_A_Justificar: idFalta,
                    justificacion: result.value
                })
            });

            const data = await response.json();

            if (data.success) {
                await Swal.fire({
                    icon: 'success',
                    title: '¡Falta Justificada!',
                    text: 'La falta ha sido justificada correctamente',
                    timer: 2000,
                    showConfirmButton: false
                });
                return true;
            } else {
                throw new Error(data.message || 'Error al justificar');
            }
        } catch (error) {
            console.error('Error:', error);
            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.message || 'No se pudo justificar la falta'
            });
            return false;
        }
    }
    return false;
};

window.justificarRetardoDetalle = async function (idRetardo, nombre, fecha) {
    const result = await Swal.fire({
        title: '<i class="fas fa-file-signature"></i> Justificar Retardo',
        html: `
            <div class="justificacion-modal">
                <div class="info-usuario">
                    <div class="info-row">
                        <div class="info-label">
                            <i class="fas fa-user"></i> Usuario:
                        </div>
                        <div class="info-value">
                            <strong>${escapeHtmlString(nombre)}</strong>
                        </div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">
                            <i class="fas fa-calendar-alt"></i> Fecha:
                        </div>
                        <div class="info-value">
                            <span class="fecha-badge">${fecha}</span>
                        </div>
                    </div>
                </div>
                <div class="form-group-justificacion">
                    <label for="justificacion-text"><i class="fas fa-comment-dots"></i> Motivo de justificación:</label>
                    <textarea id="justificacion-text" class="justificacion-textarea" rows="5" placeholder="Describa detalladamente el motivo de la justificación..."></textarea>
                </div>
            </div>
        `,
        showCancelButton: true,
        confirmButtonText: '<i class="fas fa-check-circle"></i> Justificar Retardo',
        cancelButtonText: '<i class="fas fa-times"></i> Cancelar',
        confirmButtonColor: '#28a745',
        preConfirm: () => {
            const justificacion = document.getElementById('justificacion-text')?.value.trim();
            if (!justificacion) {
                Swal.showValidationMessage('La justificación es requerida');
                return false;
            }
            return justificacion;
        }
    });

    if (result.isConfirmed && result.value) {
        try {
            const response = await fetch('/api/prenomina/retardos/justificacion', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ id_A_Justificar: idRetardo, justificacion: result.value })
            });
            const data = await response.json();
            if (data.success) {
                await Swal.fire({
                    icon: 'success',
                    title: '¡Retardo Justificado!',
                    text: 'El retardo ha sido justificado correctamente',
                    timer: 2000,
                    showConfirmButton: false
                });
                return true;
            } else {
                throw new Error(data.message || 'Error al justificar');
            }
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Error', text: error.message || 'No se pudo justificar el retardo' });
            return false;
        }
    }
    return false;
};

window.RegistrosUsuarioDetalle = RegistrosUsuarioDetalle;