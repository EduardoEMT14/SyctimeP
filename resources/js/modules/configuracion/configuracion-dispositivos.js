// =============================================
// CONFIGURACIÓN Y CONSTANTES - CONFIGURACIÓN DISPOSITIVOS
// =============================================
const CONFIGURACION_CONFIG = {
    selectores: {
        tabla: '#tablaConfiguracion',
        tbody: '#configuracion-data',
        modalConfiguracion: '#modalConfiguracionReloj',
        modalConfirmar: '#modalConfirmarConfig',
        modalResultado: '#modalResultadoConfig',
        loading: '#configuracionLoading',
        configGrid: '#asistencia-cards',
        configContent: '#asistenciaContent',
        configDetail: '#asistenciaDetailContent',
    },
    endpoints: {
        dispositivos: '/api/dispositivos/sincronizacion',
        horafecha: '/api/dispositivos/horafecha',
        horafechaById: (id) => `/api/dispositivos/horafecha/${id}`
    },
    mensajes: {
        errorCarga: 'Error al cargar los dispositivos',
        errorConexion: 'Error de conexión con el servidor',
        sinDispositivos: 'No hay dispositivos registrados',
        camposRequeridos: 'Debe seleccionar fecha y hora',
        configuracionExitosa: 'Fecha y hora configuradas exitosamente',
        errorConfiguracion: 'Error al configurar fecha y hora',
        obteniendoDatos: 'Obteniendo datos del dispositivo...'
    }
};

// =============================================
// API SERVICE
// =============================================
const ConfiguracionApi = {
    async request(url, options = {}) {
        const token = document.querySelector('meta[name="csrf-token"]')?.content;
        const apiToken = document.querySelector('meta[name="api-token"]')?.content || localStorage.getItem('token');

        const headers = {
            'X-CSRF-TOKEN': token,
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            ...(apiToken && { 'Authorization': `Bearer ${apiToken}` })
        };

        try {
            const response = await fetch(url, {
                ...options,
                headers,
                credentials: 'same-origin'
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw {
                    status: response.status,
                    message: errorData.message || errorData.error || 'Error en la petición',
                    data: errorData
                };
            }

            return await response.json();
        } catch (error) {
            console.error('Error en API:', error);
            throw error;
        }
    },

    obtenerDispositivos() {
        return this.request(CONFIGURACION_CONFIG.endpoints.dispositivos);
    },

    obtenerFechaHora(idDispositivo) {
        return this.request(CONFIGURACION_CONFIG.endpoints.horafechaById(idDispositivo));
    },

    actualizarFechaHora(idDispositivo, fecha, hora) {
        return this.request(CONFIGURACION_CONFIG.endpoints.horafecha, {
            method: 'PATCH',
            body: JSON.stringify({
                idDispositivo,
                fecha,
                hora
            })
        });
    }
};

// =============================================
// UTILERÍAS
// =============================================
const ConfiguracionUtils = {
    mostrarLoading: (mostrar = true) => {
        const loading = document.querySelector(CONFIGURACION_CONFIG.selectores.loading);
        if (loading) loading.style.display = mostrar ? 'flex' : 'none';
    },

    mostrarAlerta: (icono, titulo, texto, timer = 1500) => {
        Swal.fire({ icon: icono, title: titulo, text: texto, timer, showConfirmButton: false });
    },

    mostrarConfirmacion: async (titulo, texto, icono = 'question') => {
        const result = await Swal.fire({
            title: titulo,
            text: texto,
            icon: icono,
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Sí, configurar',
            cancelButtonText: 'Cancelar'
        });
        return result.isConfirmed;
    },

    destruirDataTable: () => {
        if ($.fn?.DataTable && $.fn.DataTable.isDataTable(CONFIGURACION_CONFIG.selectores.tabla)) {
            try {
                $(CONFIGURACION_CONFIG.selectores.tabla).DataTable().destroy();
                $(CONFIGURACION_CONFIG.selectores.tabla).removeClass('dataTable no-footer').attr('style', '');
            } catch (e) { }
        }
    },

    obtenerArrayDatos: (data) => {
        if (Array.isArray(data)) return data;
        if (data?.data && Array.isArray(data.data)) return data.data;
        return [];
    },

    formatearFechaHora: (fecha, hora) => {
        if (!fecha || !hora) return '<span class="text-muted">No configurado</span>';
        return `${fecha} ${hora}`;
    },

    obtenerEstado: (fecha, hora) => {
        if (fecha && hora) {
            return { clase: 'status-online', texto: 'Configurado', icono: 'fa-check-circle' };
        }
        return { clase: 'status-offline', texto: 'Sin configurar', icono: 'fa-exclamation-triangle' };
    },

    obtenerFechaHoraActual: () => {
        const ahora = new Date();
        const fecha = ahora.toISOString().split('T')[0];
        const hora = ahora.toTimeString().split(' ')[0];
        return { fecha, hora };
    },

    formatearHoraInput: (hora) => {
        if (!hora) return '';
        return hora.substring(0, 5);
    }
};

// =============================================
// RENDERIZADO DE TABLA
// =============================================
const ConfiguracionTable = {
    renderLoading() {
        const tbody = document.querySelector(CONFIGURACION_CONFIG.selectores.tbody);
        if (!tbody) return;

        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center py-5">
                    <div class="spinner-border text-primary" role="status">
                        <span class="visually-hidden">Cargando...</span>
                    </div>
                </td>
            </tr>
        `;
    },

    renderError() {
        const tbody = document.querySelector(CONFIGURACION_CONFIG.selectores.tbody);
        if (!tbody) return;

        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center py-5" style="color: var(--danger);">
                    <i class="fas fa-exclamation-circle" style="font-size: 32px;"></i>
                    <p>${CONFIGURACION_CONFIG.mensajes.errorCarga}</p>
                    <button class="btn btn-sm btn-primary" onclick="cargarDispositivosConfiguracion()">Reintentar</button>
                </td>
            </tr>
        `;
    },

    renderVacio() {
        const tbody = document.querySelector(CONFIGURACION_CONFIG.selectores.tbody);
        if (!tbody) return;

        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center py-5">
                    <i class="fas fa-microchip fa-3x text-muted mb-3"></i>
                    <p class="text-muted">${CONFIGURACION_CONFIG.mensajes.sinDispositivos}</p>
                </td>
            </tr>
        `;
    },

    renderDispositivos(dispositivos) {
        const tbody = document.querySelector(CONFIGURACION_CONFIG.selectores.tbody);
        if (!tbody) return;

        if (!dispositivos?.length) {
            this.renderVacio();
            return;
        }

        tbody.innerHTML = dispositivos.map(item => {
            const dispositivo = item.dispositivo;
            const id = dispositivo.idDispositivo;
            const nombre = dispositivo.nombre || '';
            const descripcion = dispositivo.descripcion || '';
            const ip = dispositivo.ip || '';
            const fecha = item.fecha || null;
            const hora = item.hora || null;
            const estado = ConfiguracionUtils.obtenerEstado(fecha, hora);

            return `
            <tr data-id="${id}">
                <td style="padding: 12px 16px; font-weight: 500;">
                    ${nombre}
                </td>
                <td style="padding: 12px 16px; font-family: monospace; color: var(--success);">${ip}</td>
                <td style="padding: 12px 16px; text-align: center;">
                    <span class="status-badge ${estado.clase}">
                        <i class="fas ${estado.icono}"></i> ${estado.texto}
                    </span>
                </td>
                <td style="padding: 12px; text-align: center;">
                    <div style="display: flex; gap: 5px; justify-content: center;">
                        <button class="btn-accion autorizar" onclick="abrirModalConfiguracion(${id}, '${nombre.replace(/'/g, "\\'")}')" 
                            title="Configurar fecha y hora">
                            <i class="fas fa-clock"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
        }).join('');

        setTimeout(() => this.inicializarDataTable(), 100);
    },

    inicializarDataTable() {
        if (!$.fn?.DataTable) return;

        const $table = $(CONFIGURACION_CONFIG.selectores.tabla);
        if (!$table.length || $table.find('tbody tr td[colspan]').length) return;

        if ($.fn.DataTable.isDataTable(CONFIGURACION_CONFIG.selectores.tabla)) {
            return $(CONFIGURACION_CONFIG.selectores.tabla).DataTable({ retrieve: true });
        }

        $table.DataTable({
            language: {
                url: '/js/datatables/es-ES.json',
                emptyTable: "No hay dispositivos disponibles",
                zeroRecords: "No se encontraron dispositivos",
                infoEmpty: "Mostrando 0 a 0 de 0 dispositivos",
            },
            pageLength: 10,
            lengthMenu: [[5, 10, 25, 50, -1], [5, 10, 25, 50, "Todos"]],
            responsive: true,
            autoWidth: false,
            ordering: true,
            order: [[0, 'asc']]
        });
    },

    actualizarEstadisticas(dispositivos) {
        const total = dispositivos.length;
        // Ahora los datos están en item.fecha e item.hora
        const configurados = dispositivos.filter(item => item.fecha && item.hora).length;
        const sinConfigurar = total - configurados;

        const totalElement = document.getElementById('totalDispositivosConfig');
        const configuradosElement = document.getElementById('totalConfigurados');
        const sinConfigurarElement = document.getElementById('totalSinConfigurar');

        // También actualiza el de "Hora no sincronizada" si lo necesitas
        const horaNoSincElement = document.getElementById('totalHoraNoSinc');
        const horaNoSinc = dispositivos.filter(item => item.fecha && !item.hora).length;
        if (horaNoSincElement) horaNoSincElement.textContent = horaNoSinc;

        if (totalElement) totalElement.textContent = total;
        if (configuradosElement) configuradosElement.textContent = configurados;
        if (sinConfigurarElement) sinConfigurarElement.textContent = sinConfigurar;
    },

    actualizarFila(dispositivoId, fecha, hora) {
        const fila = document.querySelector(`#tablaConfiguracion tbody tr[data-id="${dispositivoId}"]`);
        if (!fila) return;

        const estado = ConfiguracionUtils.obtenerEstado(fecha, hora);

        const celdas = fila.cells;
        // La columna de estado ahora es la tercera (índice 2)
        if (celdas[2]) {
            celdas[2].innerHTML = `
            <span class="status-badge ${estado.clase}">
                <i class="fas ${estado.icono}"></i> ${estado.texto}
            </span>
        `;
        }

        // Actualizar estadísticas
        const dispositivos = Array.from(document.querySelectorAll('#tablaConfiguracion tbody tr[data-id]')).map(tr => {
            const estadoSpan = tr.cells[2]?.querySelector('.status-badge');
            const esConfigurado = estadoSpan?.classList.contains('status-online');
            return { fecha: esConfigurado ? '2024-01-01' : null, hora: esConfigurado ? '00:00:00' : null };
        });

        const configurados = dispositivos.filter(d => d.fecha && d.hora).length;
        const total = dispositivos.length;

        const totalElement = document.getElementById('totalDispositivosConfig');
        const configuradosElement = document.getElementById('totalConfigurados');
        const sinConfigurarElement = document.getElementById('totalSinConfigurar');

        if (totalElement) totalElement.textContent = total;
        if (configuradosElement) configuradosElement.textContent = configurados;
        if (sinConfigurarElement) sinConfigurarElement.textContent = total - configurados;
    }
};

// =============================================
// GESTIÓN DE FILTROS
// =============================================
const ConfiguracionFiltros = {
    dispositivosOriginales: [],

    aplicarFiltros() {
        const busqueda = document.getElementById('buscarDispositivoConfig')?.value.toLowerCase() || '';
        const estado = document.getElementById('filtroEstadoConfig')?.value || 'todos';

        let filtrados = [...this.dispositivosOriginales];

        if (busqueda) {
            filtrados = filtrados.filter(dispositivo => {
                const nombre = dispositivo.nombre || '';
                const ip = dispositivo.ip || '';
                return nombre.toLowerCase().includes(busqueda) || ip.toLowerCase().includes(busqueda);
            });
        }

        if (estado !== 'todos') {
            filtrados = filtrados.filter(dispositivo => {
                const configurado = dispositivo.fecha && dispositivo.hora;
                if (estado === 'configurado') return configurado;
                if (estado === 'pendiente') return !configurado;
                return true;
            });
        }

        ConfiguracionTable.renderDispositivos(filtrados);
    },

    limpiarFiltros() {
        const busquedaInput = document.getElementById('buscarDispositivoConfig');
        const estadoSelect = document.getElementById('filtroEstadoConfig');

        if (busquedaInput) busquedaInput.value = '';
        if (estadoSelect) estadoSelect.value = 'todos';

        ConfiguracionTable.renderDispositivos(this.dispositivosOriginales);
    },

    setDispositivos(dispositivos) {
        this.dispositivosOriginales = dispositivos;
    }
};

// =============================================
// MODAL DE CONFIGURACIÓN
// =============================================
const ConfiguracionModal = {
    dispositivoActual: null,

    async abrir(id, nombre) {
        const modal = document.querySelector(CONFIGURACION_CONFIG.selectores.modalConfiguracion);
        if (!modal) return;

        ConfiguracionUtils.mostrarLoading(true);

        try {
            // Obtener fecha y hora actual del dispositivo
            const data = await ConfiguracionApi.obtenerFechaHora(id);

            console.log('Datos recibidos:', data);

            this.dispositivoActual = { id, nombre };

            const fechaInput = document.getElementById('FechaReloj');
            const horaInput = document.getElementById('HoraReloj');
            const idReloj = document.getElementById('idReloj');

            // CONVERTIR FECHA DE DD-MM-YYYY a YYYY-MM-DD
            let fechaActual = data.fecha || '';
            if (fechaActual && fechaActual.includes('-')) {
                const partes = fechaActual.split('-');
                // Si viene en formato DD-MM-YYYY (como tu caso)
                if (partes[0].length === 2 && partes[1].length === 2 && partes[2].length === 4) {
                    fechaActual = `${partes[2]}-${partes[1]}-${partes[0]}`;
                }
            }

            const horaActual = data.hora || '';

            console.log('Fecha convertida para input:', fechaActual);
            console.log('Hora:', horaActual);

            if (fechaInput) fechaInput.value = fechaActual;
            if (horaInput) horaInput.value = ConfiguracionUtils.formatearHoraInput(horaActual);
            if (idReloj) idReloj.value = id;

            modal.classList.add('show');
        } catch (error) {
            console.error('Error al obtener datos del dispositivo:', error);
            ConfiguracionUtils.mostrarAlerta('error', 'Error', 'No se pudieron obtener los datos del dispositivo');
        } finally {
            ConfiguracionUtils.mostrarLoading(false);
        }
    },

    cerrar() {
        const modal = document.querySelector(CONFIGURACION_CONFIG.selectores.modalConfiguracion);
        if (modal) modal.classList.remove('show');
        this.dispositivoActual = null;
    },

    validar() {
        const fecha = document.getElementById('FechaReloj')?.value;
        const hora = document.getElementById('HoraReloj')?.value;

        if (!fecha || !hora) {
            ConfiguracionUtils.mostrarAlerta('error', 'Campos requeridos', CONFIGURACION_CONFIG.mensajes.camposRequeridos);
            return false;
        }

        // Validar formato de hora (HH:MM:SS)
        const horaPattern = /^([0-1][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/;
        if (!horaPattern.test(hora) && !/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/.test(hora)) {
            ConfiguracionUtils.mostrarAlerta('error', 'Formato inválido', 'La hora debe estar en formato HH:MM:SS o HH:MM');
            return false;
        }

        return true;
    },

    async guardar() {
        if (!this.validar()) return;

        const id = document.getElementById('idReloj')?.value;
        let fecha = document.getElementById('FechaReloj')?.value;
        let hora = document.getElementById('HoraReloj')?.value;
        const sincronizarZona = document.getElementById('sincronizarZonaHoraria')?.checked || false;
        const reiniciar = document.getElementById('reiniciarDespues')?.checked || false;

        // Asegurar formato HH:MM:SS
        if (hora && hora.split(':').length === 2) {
            hora = `${hora}:00`;
        }

        // Si se sincroniza con zona horaria, usar hora actual
        if (sincronizarZona) {
            const ahora = ConfiguracionUtils.obtenerFechaHoraActual();
            fecha = ahora.fecha;
            hora = ahora.hora;
        }

        const confirmado = await ConfiguracionUtils.mostrarConfirmacion(
            'Confirmar configuración',
            `¿Estás seguro de que deseas configurar la fecha y hora para el dispositivo "${this.dispositivoActual?.nombre}"?\n\nFecha: ${fecha}\nHora: ${hora}`
        );

        if (!confirmado) return;

        ConfiguracionUtils.mostrarLoading(true);

        try {
            await ConfiguracionApi.actualizarFechaHora(parseInt(id), fecha, hora);

            // Actualizar la fila en la tabla
            ConfiguracionTable.actualizarFila(parseInt(id), fecha, hora);

            ConfiguracionUtils.mostrarAlerta('success', 'Éxito', CONFIGURACION_CONFIG.mensajes.configuracionExitosa);
            this.cerrar();

            // Si se seleccionó reiniciar, mostrar mensaje adicional
            if (reiniciar) {
                setTimeout(() => {
                    ConfiguracionUtils.mostrarAlerta('info', 'Reinicio', 'El dispositivo se reiniciará en unos momentos');
                }, 1500);
            }
        } catch (error) {
            console.error('Error al configurar fecha/hora:', error);
            ConfiguracionUtils.mostrarAlerta('error', 'Error', error.message || CONFIGURACION_CONFIG.mensajes.errorConfiguracion);
        } finally {
            ConfiguracionUtils.mostrarLoading(false);
        }
    }
};

// =============================================
// FUNCIONES PRINCIPALES
// =============================================
async function cargarDispositivosConfiguracion() {
    const tbody = document.querySelector(CONFIGURACION_CONFIG.selectores.tbody);
    if (!tbody) return;

    ConfiguracionUtils.destruirDataTable();
    ConfiguracionTable.renderLoading();

    try {
        const dispositivos = await ConfiguracionApi.obtenerDispositivos();

        ConfiguracionFiltros.setDispositivos(dispositivos);
        ConfiguracionTable.renderDispositivos(dispositivos);
        ConfiguracionTable.actualizarEstadisticas(dispositivos);

    } catch (error) {
        console.error('Error al cargar dispositivos:', error);
        ConfiguracionTable.renderError();
    }
}

function abrirModalConfiguracion(id, nombre) {
    ConfiguracionModal.abrir(id, nombre);
}

// =============================================
// CONFIGURACIÓN DE EVENTOS
// =============================================
function configurarEventosConfiguracion() {
    const btnFiltrar = document.getElementById('btnFiltrarConfig');
    if (btnFiltrar) {
        btnFiltrar.removeEventListener('click', () => ConfiguracionFiltros.aplicarFiltros());
        btnFiltrar.addEventListener('click', () => ConfiguracionFiltros.aplicarFiltros());
    }

    const btnLimpiar = document.getElementById('btnLimpiarFiltrosConfig');
    if (btnLimpiar) {
        btnLimpiar.removeEventListener('click', () => ConfiguracionFiltros.limpiarFiltros());
        btnLimpiar.addEventListener('click', () => ConfiguracionFiltros.limpiarFiltros());
    }

    const buscarInput = document.getElementById('buscarDispositivoConfig');
    if (buscarInput) {
        buscarInput.removeEventListener('keyup', () => ConfiguracionFiltros.aplicarFiltros());
        buscarInput.addEventListener('keyup', () => ConfiguracionFiltros.aplicarFiltros());
    }

    const closeModal = document.getElementById('closeModalConfiguracion');
    if (closeModal) {
        closeModal.removeEventListener('click', () => ConfiguracionModal.cerrar());
        closeModal.addEventListener('click', () => ConfiguracionModal.cerrar());
    }

    const cancelarBtn = document.getElementById('cancelarConfiguracion');
    if (cancelarBtn) {
        cancelarBtn.removeEventListener('click', () => ConfiguracionModal.cerrar());
        cancelarBtn.addEventListener('click', () => ConfiguracionModal.cerrar());
    }

    const guardarBtn = document.getElementById('guardarConfiguracion');
    if (guardarBtn) {
        guardarBtn.removeEventListener('click', () => ConfiguracionModal.guardar());
        guardarBtn.addEventListener('click', () => ConfiguracionModal.guardar());
    }

    // Sincronizar con zona horaria
    const sincronizarCheckbox = document.getElementById('sincronizarZonaHoraria');
    if (sincronizarCheckbox) {
        sincronizarCheckbox.addEventListener('change', (e) => {
            const fechaInput = document.getElementById('FechaReloj');
            const horaInput = document.getElementById('HoraReloj');

            if (e.target.checked) {
                const { fecha, hora } = ConfiguracionUtils.obtenerFechaHoraActual();
                if (fechaInput) fechaInput.value = fecha;
                if (horaInput) horaInput.value = ConfiguracionUtils.formatearHoraInput(hora);
                if (fechaInput) fechaInput.readOnly = true;
                if (horaInput) horaInput.readOnly = true;
            } else {
                if (fechaInput) fechaInput.readOnly = false;
                if (horaInput) horaInput.readOnly = false;
            }
        });
    }

    window.removeEventListener('click', window.configuracionClickHandler);
    window.configuracionClickHandler = (e) => {
        const modal = document.querySelector(CONFIGURACION_CONFIG.selectores.modalConfiguracion);
        if (e.target === modal) ConfiguracionModal.cerrar();
    };
    window.addEventListener('click', window.configuracionClickHandler);
}

// =============================================
// FUNCIONES EXPUESTAS GLOBALMENTE
// =============================================
window.abrirModalConfiguracion = abrirModalConfiguracion;
window.cargarDispositivosConfiguracion = cargarDispositivosConfiguracion;

// =============================================
// INICIALIZACIÓN
// =============================================
window.initConfiguracionDispositivos = function () {
    cargarDispositivosConfiguracion();
    configurarEventosConfiguracion();
};

document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('tablaConfiguracion')) {
        setTimeout(() => initConfiguracionDispositivos(), 100);
    }
});